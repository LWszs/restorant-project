import { useNavigate } from "react-router-dom";
import { useMeja } from "../DataContext/MejaContext";
import axios from 'axios';
import { useOrder } from "../DataContext/OrderContext";
import { CircleX } from "lucide-react";
import { useRef } from "react";


function TablePickerFooter({ mejaTerpilih, setErrorTidakPilih }) {

    const navigate = useNavigate();
    const openRef = useRef(null);
    const { refreshMeja, setRefreshMeja } = useMeja();
    const { mencari1DataMeja } = useMeja();
    const { mencari1OrderMeja } = useOrder();

    const meja_status = mencari1DataMeja(mejaTerpilih);
    const mejaTerisi = meja_status?.meja_status === "Terisi";
    const adaOrder = mencari1OrderMeja(mejaTerpilih).length > 0;

    async function order() {
        if (mejaTerpilih !== 0 && !mejaTerisi) {

            try {
                const updateMeja = await axios.patch("/api/meja/UpdateStatus", {
                    meja_id: mejaTerpilih
                });
                setRefreshMeja(!refreshMeja);
                navigate("/FoodOrder");
            }
            catch (error) {
                console.log(error);
            }

        }
        else {
            setErrorTidakPilih(true);
        }
    }

    function payment() {
        navigate(`/Payment/DineIn/${mejaTerpilih}`);
    }

    function teks() {
        if (!adaOrder && mejaTerisi) {
            return (
                <span className="flex justify-center items-center gap-1">
                    <CircleX className="inline w-4" /> Cancel Order
                </span>
            );
        }
        else if (mejaTerisi) {
            return 'Payment';
        }
        else {
            return "Order";
        }
    }

    async function deleteOrder(){
        try{
            await axios.patch("/api/meja/deleteOrder",{
                meja_id : mejaTerpilih
            });
            setRefreshMeja(!refreshMeja);
        }
        catch(error){
            console.log(error);
        }
    }

    return (
        <footer className="bg-green-800 p-2 text-white flex flex-col items-center">
            <button
                className={`
                    p-2 rounded-2xl whitespace-nowrap text-sm
                    hover:scale-110 active:scale-105 cursor-pointer w-[50%]
                    ${!adaOrder && mejaTerisi ? "bg-black-green text-red-400" : "bg-green-600"}  
                `}
                onClick={
                    () => {
                        if (!adaOrder && mejaTerisi) {
                            openRef.current.show();
                        }
                        else if (mejaTerisi) {
                            payment()
                        }
                        else {
                            order()
                        }
                    }
                }
            >
                {teks()}
            </button>
            <dialog ref={openRef}
                className="
                    bg-transparent
                    absolute top-0 left-0 z-11
                    w-full h-full
                    backdrop-blur-xs
                    open:flex justify-center items-center
                "
            >
                <div
                    className="
                        bg-black-green text-support p-3 w-[25%]
                        rounded-2xl min-w-80
                    "
                >
                    <h3 className="text-2xl font-bold">Konfirmasi Pembatalan ?</h3>

                    <p className="text-sm mt-7 font-normal">
                        Pemesanan Meja di Meja no <strong>{mejaTerpilih}</strong> Akan sepenuhnya hilang pastikan Meja tersebut telah kosong ataupun meja tersebut telah dibatalkan Pemesanannya oleh Customer
                    </p>

                    <div className="mt-7 flex justify-end gap-2">
                        <button 
                            className="
                                cursor-pointer
                                text-white p-2 rounded-2xl
                                hover:bg-gray-500
                            "
                            onClick={
                                () => openRef.current.close()
                            }
                        >
                            Batal
                        </button>

                        <button 
                            className="
                                cursor-pointer
                                rounded-2xl p-2 
                                bg-red-600 text-white
                                hover:bg-red-400
                            "
                            onClick={
                                () =>{
                                    deleteOrder();
                                    openRef.current.close();
                                }
                            }
                        >
                            Lanjutkan
                        </button>
                    </div>
                </div>
            </dialog>
        </footer>
    );
}

export default TablePickerFooter;