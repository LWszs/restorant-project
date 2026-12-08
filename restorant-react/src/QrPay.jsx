import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import FormatLengkap from "./reusable/RupiahFormat";
import axios from "axios";

function QrPay() {

    /* PARAMS AWAL */
    const { orderType, orderToken, customerName } = useParams();

    /* DATA ORDER */
    const [dataOrder, setDataOrder] = useState([]);
    const [totalPrice , setTotalPrice] = useState(0);

    /* NAVIGATE */
    const navigate = useNavigate();


    const dateVar = new Date();
    const date = `${dateVar.getDate()}/${dateVar.getMonth()}/${dateVar.getFullYear()}, 
                ${dateVar.getHours()}.${dateVar.getMinutes()}.${dateVar.getSeconds()}`;

    const hitungTotal = (order) =>{
        const total = order.reduce((acc, order) => {
            return acc + Number(order.total_price);
        }, 0);
        return total
    }

    useEffect(() => {

        const fetchOrder = async () => {
            /* TAKE AWAY AMBIL DATA */
            if (orderType === "TakeAway") {
                const isValid = /^[a-zA-Z\s]+$/.test(customerName?.trim());

                if (!(customerName)) return navigate('/NotFound');

                if (customerName.trim().length <= 3) return navigate('/NotFound');

                if (!(isValid)) return navigate('/NotFound');

                try {
                    const dataOrder = await axios.get("/api/orderCart/getEmployeeOrder", {
                        
                    });
                    setDataOrder(dataOrder.data);    
                    setTotalPrice(hitungTotal(dataOrder.data));
                }
                catch (error) {
                    console.log(error);
                }
            }
            /* DINE IN AMBIL DATA */
            else if (orderType === "DineIn") {
                try {
                    const dataOrder = await axios.get("/api/order/getOneOrder", {
                        params:{
                            orderToken : orderToken
                        }
                    });
                    setDataOrder(dataOrder.data);
                    setTotalPrice(dataOrder.data[0].orders_totalPrice);
                }
                catch (error) {
                    if (error.response?.status === 404){
                        navigate('/NotFound');
                    }
                }
            }
            /* BUKAN DINE IN DAN TAKE AWAY */
            else {
                navigate('/');
                toast.warning(`Tidak ada metode pembayaran ${orderType}`);
            }
        }
        fetchOrder();
    }, []);

    const renderOrder = dataOrder.map((order) =>{
        return(
            <li key={order.product_id} className="flex justify-between">
                <p>{order.orderCart_quantity}x {order.product_name}</p>
                <p>{FormatLengkap(order.product_price)}</p>
            </li>
        );
    });

    const renderOrderDineIn = dataOrder.map((order) => {
        return(
            <li key={order.orderItems_id} className="flex justify-between">
                <p>{order.orderItems_quantity}x {order.product_name}</p>
                <p>{FormatLengkap(order.orderItems_price)}</p>
            </li>
        );
    })

    return (
        <div
            className="
                h-dvh
                flex justify-center items-center
                before:content-['']
                before:absolute before:inset-0 before:-z-10
                before:bg-login-main
                before:bg-cover before:bg-center before:bg-no-repeat
                before:brightness-40
            "
        >

            <main
                className="
                    flex flex-col gap-5
                    font-bold text-black-green
                    rounded-2xl p-2 text-md sm:text-2xl
                    bg-support
                "
            >
                <header className="flex items-center justify-center text-3xl">
                    <img src="/public/logo.webp" alt="logo-restorant" width={50} className='rounded-full' />
                    <h3>Global Bites</h3>
                </header>

                <hr className="text-gray-400" />

                <section className="flex justify-between items-center gap-3">
                    <div>
                        <p>Pesanan :</p>
                        <p>Waktu Pesanan :</p>
                        <p>Jenis Pesanan :</p>
                    </div>
                    <div className="text-right">
                        <p>{customerName}</p>
                        <p >{date}</p>
                        <p>{orderType}</p>
                    </div>
                </section>

                <hr className="text-gray-400" />

                <section className="min-h-[20dvh] max-h-[30dvh] overflow-auto p-2 rounded-2xl">
                    <ul>
                        {orderType === "DineIn" ? renderOrderDineIn : ""}
                    </ul>
                </section>

                <hr className="text-gray-400" />

                <section className="flex flex-col gap-2 mt-4">
                    <div className='flex justify-between'>
                        <div>
                            <p>Total Price Item: </p>
                            <p>Tax 11% : </p>
                            <p>Service Charge :</p>
                        </div>
                        <div>
                            <p>{FormatLengkap(totalPrice)}</p>
                            <p>{FormatLengkap((11 / 100) * totalPrice)}</p>
                            <p>{FormatLengkap((5/100)*totalPrice)}</p>
                        </div>
                    </div>
                    <hr />
                    <div className='flex justify-between'>
                        <p>Total Price </p>
                        <p>
                            {FormatLengkap(Number(totalPrice) + ((11 / 100) * totalPrice) + ((5/100)*totalPrice))}
                            </p>
                    </div>
                </section>
                <button 
                    className="bg-black-green text-white rounded-2xl p-2"
                >
                    Payment
                </button>
            </main>

        </div>
    );

}

export default QrPay;