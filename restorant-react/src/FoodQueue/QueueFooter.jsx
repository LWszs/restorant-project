import { useOrder } from '../DataContext/OrderContext';
import { useMeja } from '../DataContext/MejaContext';
import { useState } from 'react';
import { data, useLocation } from 'react-router-dom';
import TableListSemua from '../TablePicker/TableListSemua';
import axios from 'axios';
import FoodQueue from './FoodQueue';
import TableQueue from '../TablePicker/TableQueue';


function QueueFooter({setRefresh,refresh,QueueHeader,Footer,mejaTerpilih,lantaiMejaTerpilih}){


    const [expand , setExpand] = useState(false);

    const location = useLocation();

    /* CONTEXT ORDER */
    const {orderData} = useOrder();
    const {orderMeja} = useOrder();
    const {dataMeja} = useMeja();

    const {bufferingTotal , setBufferingTotal} = useOrder();
    const {totalPrice , setTotalPrice} = useOrder();

    /* ERROR ORDER TIDAK ADA PILIH MEJA (KHUSUS UNTUK TABLE PICKER) */
    const [errorTidakPilih , setErrorTidakPilih] = useState(false);

    /* MERESET/MENGHAPUS SEMUA ORDER YANG SUDAH DI ORDER */
    async function resetOrder(){
        try{
            await axios.delete('/api/orderCart/resetOrder');
            setRefresh(!refresh);
            setTotalPrice(0);
        }
        catch(error){
            console.log(error);
        }
    }

    /* MENAMPILKAN SEMUA ORDER YANG ADA */
    const orderList = orderData.map(order =>{
        return(
            <li key={order.orderCart_id}>
                <FoodQueue {...order} setRefresh={setRefresh} setBufferingTotal={setBufferingTotal}/>
            </li>
        );
    });

    const tableListTerpilih = dataMeja.filter( (meja) => { return meja.meja_id === mejaTerpilih}).map((meja) =>{
        const dataOrderMeja = orderMeja.filter((order) =>{
            return order.orders_mejaId === meja.meja_id
        })
        return(
            <li key={meja.meja_id}>
                <TableQueue {...meja} dataOrderMeja={dataOrderMeja}/>
            </li>
        );
    });

    return(
        <section
            className={`flex flex-col shrink-0 overflow-hidden
                sm:max-h-none sm:max-w-75 sm:min-w-50 md:max-w-none
                lg:w-90 sm:h-[85dvh] sm:m-4 sm:rounded-b-2xl
            `}
        >
            <QueueHeader 
                resetOrder={resetOrder} 
                setExpand={setExpand} expand={expand} 
                mejaTerpilih={mejaTerpilih} lantaiMejaTerpilih={lantaiMejaTerpilih} 
                errorTidakPilih={errorTidakPilih}
            />

            <ul 
                className={`
                    bg-gray-200 sm:hidden h-50 overflow-y-auto transition-all duration-800 ${expand ? "max-h-100" : "max-h-0"} border border-green-700
                `}
            >
                {location.pathname !== "/" ? orderList : 
                    mejaTerpilih === 0 ? <TableListSemua/>  : tableListTerpilih
                }
            </ul>
            <ul className="hidden bg-gray-200 sm:block flex-1 overflow-y-auto">
                {location.pathname !== "/" ? orderList : 
                    mejaTerpilih === 0 ? <TableListSemua/>  : tableListTerpilih
                }
            </ul>

            <Footer 
                bufferingTotal={bufferingTotal} 
                totalPrice={totalPrice} 
                mejaTerpilih={mejaTerpilih}
                setErrorTidakPilih={setErrorTidakPilih}
            />
        </section>
    );
}

export default QueueFooter;