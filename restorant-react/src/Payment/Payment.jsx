import { QrCode, CreditCard, Banknote } from 'lucide-react';
import { useOrder } from "../DataContext/OrderContext";
import PaymentQueue from "./PaymentQueue.jsx"
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMeja } from '../DataContext/MejaContext.jsx';

function Payment(){

    /* STYLE */
    const styleContainer = "bg-gray-200 rounded-lg p-3 text-black-green flex flex-col gap-2";

    /* TYPE */
    const { orderType , mejaId } = useParams();

    /* LIST OBJECT UNTUK DI RENDER */
    const listButtonPembayaran = [
        {label:"Qris" , icon:QrCode},
        {label:"Kartu" , icon:CreditCard},
        {label:"Cash" , icon:Banknote}
    ];

    /* DATA ORDER */
    const {mencari1OrderMeja , orderData} = useOrder();
    
    /* DATA MEJA */
    const {setMejaTerpilih} = useMeja();

    /* STATE PEMBAYARAN */
    const [pembayaran ,setPembayaran] = useState("Qris");

    /* RENDER LIST */
    const renderButtonPembayaran = listButtonPembayaran.map((button) =>{
        return(
            <li key={button.label}>
                <button 
                    className={`
                        flex flex-col items-center 
                        bg-black-green text-white 
                        p-1 px-3 rounded-2xl
                        hover:scale-105 active:scale-110
                        ${pembayaran === button.label ? "scale-110" : ""}
                    `}
                    onClick={() =>{
                        setPembayaran(button.label);
                    }}
                >
                    <button.icon/>{button.label}
                </button>
            </li>
        );
    });

    function render(){
        if (orderType === "DineIn"){
            const orderMeja = mencari1OrderMeja(Number(mejaId));
            return orderMeja.map((order) => (
                <li key={order.orderItems_id}>
                    <PaymentQueue {...order}/>
                </li>
            ));
        }
        else if (orderType === "TakeAway"){

            return orderData.map((order) => (
                <li key={order.orderCart_id}>
                    <PaymentQueue {...order}/>
                </li>
            ));
        }

        return null

    }


    return(
        <main className="p-2 flex flex-col gap-2 font-bold">

            <section className={`${styleContainer} h-[40vh] min-h-0`}>
                <h2>Rincian Pesanan</h2>
                <hr />
                <ul className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col gap-2">
                    {render()}
                </ul>
            </section>
                
            <section className={`${styleContainer}`}>

                <h2>Metode Pembayaran</h2>
                
                <hr />

                <ul className="flex justify-around">
                    {renderButtonPembayaran}
                </ul>
                {pembayaran === "Qris" &&
                    <section>

                    </section>
                }

            </section>
            
            <section>

            </section>

        </main>
    );
}

export default Payment;