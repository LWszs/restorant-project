import FormatLengkap from '../reusable/RupiahFormat';
import { useEffect, useState } from 'react';
import axios from 'axios';
import debounce from 'lodash.debounce';
import { useCallback } from 'react';
import {Trash} from 'lucide-react';

function FoodQueue({orderCart_id,orderCart_quantity,product_name,product_img,product_price,setRefresh,setBufferingTotal}){

    /* STYLE */
    const styleButtonAction = "cursor-pointer border-2 p-1 hover:scale-105 active:scale-100";

    /* MENAMPILKAN HARGA DAN QUANTITY */
    const [quantity , setQuantity] = useState(orderCart_quantity);
    let totalPrice = quantity * product_price;  

    /* SETIAP KALI ORDER QUANTITY BERUBAH  = RENDER */
    useEffect(() =>{
        setQuantity(orderCart_quantity);
    },[orderCart_quantity])

    /* MENEKAN TOMBOL + AKAN MEMANGGIL DEBOUNCE YANG SIAP MENAMBAH QUANTITY */
    const addCode = () =>{
        const newQuantity = quantity + 1;
        setQuantity(newQuantity);
        setBufferingTotal(true);
        debounceChange(newQuantity);
    }

    /* KETIKA MENEKAN TOMBOL - AKAN MEMANGGIL DEBOUNCE YANG SIAP MENGURANGI QUANTITY */
    const subtractCode = () =>{
        const newQuantity = quantity - 1;
        setQuantity(newQuantity);
        setBufferingTotal(true);
        debounceChange(newQuantity);
    }

    /* DIGUNAKAN UNTUK SETIAP KALI MEGGANTI QUANTITY DI INPUT AKAN FETCH DB TAPI DIKOMBO DENGAN DEBOUNCE AGAR TIDAK TERLALU BANYAK REQUEST */
    const onchangeCode = (event) =>{
        let newQuantity = Number(event.target.value);
        setBufferingTotal(true);
        if (newQuantity <= 0){
            setQuantity(0);
            return
        }

        if (newQuantity > 0){
            setQuantity(newQuantity);
            debounceChange(newQuantity);
        }
    }

    /* MENJAGA REQUEST YANG TERLALU BANYAK */
    const debounceChange = useCallback(/* CALLBACK DIGUNAKAN KETIKA BROWSER KE RENDER YANG DI DALAM CALLBACK TIDAK IKUT KE RENDER */
        debounce((newQuantity)=>{
            changeQuantity(newQuantity)
        },500),
        []
    );

    /* FETCH DATA DB UNTUK MENGGANTI QUANTITY*/
    async function changeQuantity(newQuantity){
        try{
            const response = await axios.patch(`/api/orderCart/addOrder/${orderCart_id}`,{
                orderCart_quantity : newQuantity,
            })
            setRefresh(prev => !prev);
        }
        catch(error){
            console.log(error);
        }

    }

    async function cancel(){
        try{
            const respone = await axios.delete(`/api/orderCart/deleteOrder/${orderCart_id}`);
            setRefresh(prev => !prev);
        }
        catch(error){
            console.log(error)
        }
    }

    return(
        <figure className="max-w-120 flex rounded-2xl p-2 m-2 shadow-2xl bg-gray-300 gap-2 h-20 lg:max-w-none">
            <img src={`/food/${product_img}.webp`} alt={product_name} loading='lazy' width={70} className="rounded-2xl "/>
            <div className="flex justify-between w-full items-center">
                <figcaption className="flex flex-col gap-1 text-xs w-21">
                    <p className='truncate text-sm'>
                        {product_name}
                    </p>
                    <p className='overflow-x-auto w-[90%]'>
                        {FormatLengkap(totalPrice)}
                    </p>
                </figcaption>
                <div className="flex"> 
                    <button 
                        className={`${styleButtonAction} rounded-l-lg`}
                        onClick={subtractCode}> 
                        - 
                    </button>
                    <input 
                        type="number" 
                        min={1} 
                        className={`${styleButtonAction} w-10 text-center bg-gray-400
                        [&::-webkit-outer-spin-button]:appearance-none 
                        [&::-webkit-inner-spin-button]:appearance-none`}
                        value={quantity || ""} 
                        onChange={(event) => {onchangeCode(event);}}/>
                    <button 
                        className={`${styleButtonAction} rounded-r-lg`}
                        onClick={addCode}> 
                        + 
                    </button> 
                </div>
                <button 
                    className={`${styleButtonAction} border-0!`}
                    onClick={cancel}>
                        <abbr title="Cancel"> <Trash/> </abbr>
                </button>
            </div>
        </figure>
    );

}

export default FoodQueue;