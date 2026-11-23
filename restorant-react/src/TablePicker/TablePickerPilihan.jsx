import { useOrder } from "../DataContext/OrderContext";
import { Armchair, CircleX} from "lucide-react";
import { useLocation } from "react-router-dom";

function TablePickerPilihan(){

    const {mejaTerpilih , setMejaTerpilih} = useOrder();
    const {setLantaiMejaTerpilih} = useOrder();

    const location = useLocation();

    return(
        <section className={`
            flex rounded-2xl m-2 p-2 px-5
            ${mejaTerpilih === 0 ? 
                `bg-green-900 justify-center` : 
                `bg-green-700 justify-between ${location.pathname === "/" ? "justify-between" : "justify-center"}`
            }
        `}>
            <div className="flex items-center">
                <Armchair height={50} width={40}/>
                <p>
                    {mejaTerpilih === 0 ? 
                    "Meja Belum Terpilih" : 
                    `Meja ${mejaTerpilih}`}
                </p>
            </div>
            {mejaTerpilih !== 0 &&  location.pathname === "/" &&
                <button 
                    className="
                        text-xs rounded-xl 
                        m-2 p-1 
                        bg-black-green text-red-400 
                        hover:scale-105 active:scale-110
                    "
                    onClick={() =>{
                        setLantaiMejaTerpilih(0);
                        setMejaTerpilih(0);
                    }}
                >
                    <CircleX className="inline w-4"/> cancel
                </button>
            }
            
        </section>
    );
}

export default TablePickerPilihan;