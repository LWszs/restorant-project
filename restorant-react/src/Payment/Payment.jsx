import { QrCode, CreditCard, Banknote , Loader2 , ArrowLeft} from 'lucide-react';
import { useOrder } from "../DataContext/OrderContext";
import PaymentQueue from "./PaymentQueue.jsx"
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMeja } from '../DataContext/MejaContext.jsx';
import { toast } from 'sonner';
import {QRCodeSVG} from "qrcode.react";
import FormatLengkap from '../reusable/RupiahFormat.jsx';
import axios from 'axios';

function Payment(){

    /* STYLE */
    const styleContainer = "bg-gray-200 rounded-lg p-3 text-black-green flex flex-col gap-2";

    /* STATE */
    const [paymentBuffering , setPaymentBuffering] = useState(false);
    const [buttonPrevent , setButtonPrevent] = useState(true);
    const [customerName , setCustomerName] = useState('');

    /* TYPE */
    const { orderType , mejaId } = useParams();
    const [totalPriceRingksan , setTotalPriceRingkasan] = useState(0);
    const [orderMeja1 , setOrderMeja1] = useState([]);
    const [qrValue , setQrValue] = useState("");

    /* NAVIGATE */
    const navigate = useNavigate();

    /* LIST OBJECT UNTUK DI RENDER */
    const listButtonPembayaran = [
        {label:"Qris" , icon:QrCode},
        {label:"Card" , icon:CreditCard},
        {label:"Cash" , icon:Banknote}
    ];

    /* DATA ORDER */
    const {mencari1OrderMeja , orderData, setRefreshOrder , loadingOrderCart , setRefresh , totalPrice} = useOrder();
    const {mencari1DataMeja , loadingMeja , setRefreshMeja} = useMeja();

    /* STATE PEMBAYARAN */
    const [pembayaran ,setPembayaran] = useState("");

    /* PERATURAN Nama tidak boleh ada simbol*/
    const isValid = /^[a-zA-Z\s]+$/.test(customerName.trim());

    /* FUNCTION CEK QRIS */
    async function cekQris(buttonLabel){
        if (buttonLabel !== "Qris"){
            setPembayaran(buttonLabel);
            setButtonPrevent(false);
        }

        if (orderType === "DineIn"){
            const getToken = await axios.get("/api/order/getToken",{
                params:{
                    mejaId : mejaId
                }
            });
            const token = getToken.data;
            setQrValue(`https://f2311hb0-5173.asse.devtunnels.ms/QrPayment/DineIn/${token}`);
            setPembayaran(buttonLabel);
        }

        if (orderType === "TakeAway"){
            
            if (isValid && customerName.length>= 3){
                const employeeId = await axios.get("/api/employee/data");
                const employee_id = employeeId.data.employee_id;
                setQrValue(`https://f2311hb0-5173.asse.devtunnels.ms/QrPayment/TakeAway/${employee_id}/${customerName}`);
                setPembayaran(buttonLabel);
            }
            else if (customerName.length < 3){
                toast.warning("Customer Name minimal 3 huruf");
            }
            else if(!(isValid)){
                toast.warning("Customer Name tidak boleh ada simbol");
            }
            else{
                toast.warning("Error TOLONG DI DEBUG");
            }
        }

    }

    /* RENDER LIST */
    const renderButtonPembayaran = listButtonPembayaran.map((button) =>{
        return(
            <li key={button.label}>
                <button 
                    className={`
                        flex flex-col items-center 
                        bg-black-green text-white 
                        p-1 px-3 m-2 rounded-2xl
                        hover:scale-105 active:scale-110
                        ${pembayaran === button.label ? "scale-110 outline-3 outline-offset-2 outline-green-700" : ""}
                    `}
                    onClick={() =>{
                        cekQris(button.label);
                    }}
                >
                    <button.icon/>{button.label}
                </button>
            </li>
        );
    });

    function render(){
        if (orderType === "DineIn"){
            return orderMeja1.map((order) => (
                <li key={order.orderItems_id} className='border-b border-gray-400 p-1'>
                    <PaymentQueue 
                        quantity={order.orderItems_quantity} 
                        product_name={order.product_name}
                        product_img={order.product_img}
                        price={order.orderItems_price}
                    />
                </li>
            ));
        }
        else if (orderType === "TakeAway"){
            return orderData.map((order) => (
                <li key={order.orderCart_id} className='border-b border-gray-400 p-1'>
                    <PaymentQueue
                        quantity={order.orderCart_quantity}
                        product_name={order.product_name}
                        product_img={order.product_img}
                        price={order.product_price}
                    />
                </li>
            ));
        }
    }

    useEffect(() =>{

        if (!loadingMeja && !loadingOrderCart) {
            return
        }

        const dataMeja = mencari1DataMeja(Number(mejaId));
        const orderMeja = mencari1OrderMeja(Number(mejaId));
        setOrderMeja1(orderMeja);

        if (orderType === "DineIn"){
            setTotalPriceRingkasan(orderMeja[0].orders_totalPrice);
        }
        else{
            setTotalPriceRingkasan(totalPrice);
        }

        if (orderType !== "DineIn" && orderType !== "TakeAway"){
            navigate("/NotFound");
        }
        else if(orderType === "DineIn" && !mejaId){
            navigate("/");
            toast.warning("Order dengan Type Dine In harus ada Meja Id");
        }
        else if (orderType === "DineIn" && dataMeja.meja_status !== "Terisi"){
            navigate("/");
            toast.warning(`Meja dengan meja id ${mejaId} masih belum terisi`);
        }
        else if (orderType === "DineIn" && orderMeja.length <= 0){
            navigate("/");
            toast.warning(`Order dengan meja id ${mejaId} masih belum melakukan order`)
        }
        

    },[loadingMeja,loadingOrderCart]);

    async function membayar(){
        try{
            if (orderType === "DineIn"){
                    setPaymentBuffering(true);
                    setButtonPrevent(true);
                    const bayarOrder = await axios.post("/api/order/payment/DineIn",{
                    mejaId : mejaId,
                    paymentMethod : pembayaran
                });
            }
            else{
                if (customerName.trim().length < 3) {
                    toast.warning("Nama Customer Harus ada minimal 3 huruf untuk takeaway"); 
                    return
                };

                if (!isValid){
                    toast.warning("Nama Customer TIdak boleh ada Simbol");
                    return
                }

                setPaymentBuffering(true);
                setButtonPrevent(true);
                const bayarOrder = await axios.post("/api/order/payment/TakeAway",{
                    paymentMethod : pembayaran,
                    namaCust : customerName
                });
            }
            setPaymentBuffering(false);
            setRefreshMeja(prev => !prev);
            setRefreshOrder(prev => !prev);
            setRefresh(prev => !prev);
            navigate("/");
            orderType === "DineIn" ? 
                toast.success(`Meja dengan id ${mejaId} Berhasil membayar`)
                :
                toast.success(`Take Away dengan nama ${customerName} berhasil membayar`);
            ;    
        }
        catch(error){
            console.log(error);
            setPaymentBuffering(false);
        }
    }

    return(
        <main 
            className="
                flex flex-col gap-2
                sm:justify-center sm:items-center
                min-h-[calc(100dvh-84px)] p-2
            "
        >
            <div className='
                flex flex-col sm:flex-row
                items-center justify-center gap-2
                mt-2
            '>
                <div className="flex flex-col justify-center gap-2 w-full sm:max-w-none lg:w-110 sm:h-full">
                    <section className='flex justify-between items-center text-sm'>
                        <button 
                            className='
                                bg-black-green text-support 
                                p-1 rounded-2xl px-2 flex items-center gap-2
                            '
                            onClick={() => navigate(-1)}
                        >
                            <ArrowLeft className='w-4'/>
                            Kembali
                        </button>
                        <p className='bg-gray-200 rounded-2xl p-1 px-2 flex items-center gap-2'>
                            <span className='w-2 h-2 bg-green-400 block rounded-full'></span>
                            {orderType}
                        </p>
                    </section>

                    {orderType === "TakeAway" && 
                        <section className={`${styleContainer}`}>
                            <h2>Informasi Costumer</h2>
                            <hr />
                            <label htmlFor="namaCust" className='text-xs'>Nama Customer</label>
                            <input 
                                type="text" 
                                id='namaCust'
                                className='bg-white border border-gray-300 rounded-sm p-1 text-md'
                                placeholder='Input nama customer ...' value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                            />
                        </section>
                    }

                    <section className={`${styleContainer} h-[40vh] min-h-0`}>
                        <h2>Rincian Pesanan</h2>
                        <hr />
                        <ul className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col gap-2">
                            {render()}
                        </ul>
                    </section>
                </div>
                
                <div className='flex flex-col gap-2 w-full sm:max-w-none lg:w-100'>
                    <section className={`${styleContainer}`}>

                        <h2>Metode Pembayaran</h2>
                        
                        <hr />

                        <ul className="flex justify-around">
                            {renderButtonPembayaran}
                        </ul>
                        {pembayaran === "Qris" &&
                            <section className='flex items-center justify-center m-2'>
                                <QRCodeSVG
                                    value={qrValue}
                                    size={220}
                                    level='H'
                                    marginSize={4}
                                    className='rounded-2xl'
                                />
                            </section>
                        }
                    </section>
                    
                    <section className={`${styleContainer} bg-support`}>
                        <h2>Ringkasan Biaya</h2>

                        <hr />

                        <div className='flex justify-between'>
                            <div>
                                <p>Total Price Item: </p>
                                <p>Tax 11% : </p>
                                <p>Service Charge :</p>
                            </div>
                            <div>
                                <p>{FormatLengkap(totalPriceRingksan)}</p>
                                <p>{FormatLengkap((11 / 100) * totalPriceRingksan)}</p>
                                <p>{FormatLengkap((5/100)*totalPriceRingksan)}</p>
                            </div>
                        </div>
                        <hr className='text-gray-300'/>
                        <div className='flex justify-between'>
                            <p>Total Price </p>
                            <p>
                                {FormatLengkap(Number(totalPriceRingksan) + ((11 / 100) * totalPriceRingksan) + ((5/100)*totalPriceRingksan))}
                                </p>
                        </div>
                        {["Card","Cash"].includes(pembayaran) && 
                            <button 
                                className='
                                    bg-black-green text-white rounded-2xl p-3 mt-5
                                    hover:scale-105 active:scale-107 flex justify-center items-center
                                    disabled:cursor-not-allowed disabled:scale-100
                                '
                                onClick={membayar}
                                disabled={buttonPrevent}
                            >
                                {paymentBuffering ? 
                                    <Loader2 className='animate-spin'/>
                                    : 
                                    "Konfirmasi Pembayaran"
                                }
                            </button>
                        }
                    </section>
                </div>
            </div>

            
        </main>
    );
}

export default Payment;