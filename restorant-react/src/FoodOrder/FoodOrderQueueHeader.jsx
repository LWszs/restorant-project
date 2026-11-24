import { Trash , Info } from "lucide-react";
import FoodDetailButton from "../FoodQueue/FoodDetailButton";
import { useOrder } from "../DataContext/OrderContext";
import TablePickerPilihan from "../TablePicker/TablePickerPilihan";
import { useMeja } from "../DataContext/MejaContext";

function FoodOrderQueueHeader({resetOrder,setExpand,expand}){

    const {dineIn} = useMeja();
    const {infoFoodOrder} = useOrder();

    return(
        <section className="bg-green-800 text-white p-1 rounded-t-2xl">

            {dineIn && 
                <TablePickerPilihan/>
            }

            {(infoFoodOrder === "Tampilkan True" || infoFoodOrder === "Tampilkan False") &&

                <aside className={`
                    border border-black rounded-2xl 
                    px-2 m-2 text-sm text-green-300
                    flex items-center gap-2
                    ${infoFoodOrder === "Tampilkan True" ? "text-green-300" : "text-red-500"}
                `}>
                    <Info className="inline w-3"/>
                    <p>{infoFoodOrder === "Tampilkan True" ? "Order Berhasil Dilakukan" : "Order gagal dilakukan , silahkan coba lagi"}</p>
                </aside>
            
            }

            <div className="flex items-center justify-between text-xs">
                <button 
                    className="ml-2 cursor-pointer hover:opacity-70 active:opacity-50 flex items-center gap-1 p-2" 
                    onClick={resetOrder}
                >
                    <Trash/>
                    <p>reset</p>
                </button>

                <FoodDetailButton setExpand={setExpand} expand={expand} teks='Pesanan'/>
            </div>
        
        </section>
    );
}

export default FoodOrderQueueHeader;