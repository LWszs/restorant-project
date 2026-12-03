import { ShoppingCart , Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FormatLengkap from "../reusable/RupiahFormat";
import { useOrder } from "../DataContext/OrderContext";
import axios from "axios";
import { useState } from "react";
import { useEffect } from "react";
import { useMeja } from "../DataContext/MejaContext";
import { toast } from "sonner";


function FoodOrderFooterQueue({bufferingTotal,totalPrice}){

    /* NAVIGATE */
    const navigate = useNavigate();

    /* USE ORDER */
    const {dineIn} = useMeja();
    const {mejaTerpilih} = useMeja();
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
                setRefresh(!refresh);
                setRefreshOrder(!refreshOrder);   
                navigate("/");
                toast.success(`Berhasil melakukan order pada meja id ${mejaTerpilih}`);       
            }
            catch(error){
                console.log(error)
                toast.warning("Gagal melakukan order");
                setBufferingSubmit(false);
                setSubmit(false);
            }
        }
        else{
            navigate('/Payment/TakeAway');
        }
    }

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