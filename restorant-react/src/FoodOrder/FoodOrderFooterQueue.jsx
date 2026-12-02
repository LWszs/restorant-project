import { ShoppingCart , Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FormatLengkap from "../reusable/RupiahFormat";
import { useOrder } from "../DataContext/OrderContext";
import axios from "axios";
import { useState } from "react";
import { useEffect } from "react";
import { useMeja } from "../DataContext/MejaContext";


function FoodOrderFooterQueue({bufferingTotal,totalPrice}){

    /* NAVIGATE */
    const navigate = useNavigate();

    /* USE ORDER */
    const {dineIn} = useMeja();
    const {mejaTerpilih , setMejaTerpilih} = useMeja();
    const {infoFoodOrder,setInfoFoodOrder} = useOrder();
    const {refresh,setRefresh} = useOrder();
    const {refreshOrder , setRefreshOrder} = useOrder(); 
    
    /* TOMBOL ORDER KERJA */
    const [submit , setSubmit] = useState(false);
    const [buefferingSubmit , setBufferingSubmit] = useState(false);

    /* LANJUT KE TAHAP PEMILILHAN MEJA */
    async function next(){
        if (dineIn){
            try{
                setSubmit(true);
                setBufferingSubmit(true);
                const orderAdd = await axios.post("/api/order/orderAdd", {
                    meja_id : mejaTerpilih
                });
                setInfoFoodOrder("Tampilkan True");
                setRefresh(!refresh);
                setRefreshOrder(!refreshOrder);          
            }
            catch(error){
                console.log(error)
                setInfoFoodOrder('Tampilkan False');
                setBufferingSubmit(false);
                setSubmit(false);
            }
        }
        else{
            navigate('/Payment/TakeAway');
        }
    }

    useEffect(() =>{

        if (infoFoodOrder !== "Tampilkan True") return;

        const timer = setTimeout(() =>{
            setInfoFoodOrder(false);
            setMejaTerpilih(0);
            navigate("/");
        },2000)

        return(() =>{
            clearTimeout(timer);
            setInfoFoodOrder(false);
            setMejaTerpilih(0);
        })

    },[infoFoodOrder]);

    return(
        <footer className="bg-green-800 text-white flex justify-between items-center p-2">
            {bufferingTotal ? <Loader2 className="animate-spin" /> : 
                    
                <div className="flex w-[70%]">
                    <p className="whitespace-nowrap">
                        Total Price :
                    </p>
                    <p className="w-[60%] overflow-x-auto">
                        {FormatLengkap(totalPrice)}
                    </p>
                </div>
            }
            <button 
                onClick={next} 
                disabled={submit}
                className="
                    disabled:cursor-not-allowed disabled:opacity-50
                    cursor-pointer hover:opacity-70 active:opacity-50
                "
            >
                {buefferingSubmit ? <Loader2 className="animate-spin"/> : <ShoppingCart/>}
            </button>
        </footer>
);
}

export default FoodOrderFooterQueue;