import { useNavigate } from "react-router-dom";
import { useMeja } from "../DataContext/MejaContext";
import axios from 'axios';


function TablePickerFooter({mejaTerpilih,setErrorTidakPilih}){

    const navigate = useNavigate();
    const {refreshMeja , setRefreshMeja} = useMeja();
    const {mencari1DataMeja} = useMeja();

    async function order(){
        if (mejaTerpilih !== 0 && meja_status !== "Terisi"){
            
            try{
                const updateMeja = await axios.patch("/api/meja/UpdateStatus" , {
                    meja_id : mejaTerpilih
                });
                setRefreshMeja(!refreshMeja);
                navigate("/FoodOrder");
            }
            catch(error){
                console.log(error);
            }

        }
        else{
            setErrorTidakPilih(true);
        }
    }

    function payment(){
        navigate("/Payment");
    }


    const meja_status = mencari1DataMeja(mejaTerpilih);
    const peraturan1 = meja_status?.meja_status === "Terisi";

    return(
        <footer className="bg-green-800 p-2 text-white flex flex-col items-center">
            <button 
                className="
                    bg-green-600 p-2 rounded-2xl whitespace-nowrap text-sm
                    hover:scale-110 active:scale-105 cursor-pointer w-[50%]
                "
                onClick={
                    () =>{
                        peraturan1 ? payment() : order()
                    }
                }
                >
                    {peraturan1 ? "Payment" : "Order"}
            </button>
        </footer>
    );
}

export default TablePickerFooter;