import { createContext,useContext, useState , useEffect} from "react";
import axios from "axios";

const MejaContext = createContext(null);

export function MejaProvider({children}) {


    const [mejaTerpilih , setMejaTerpilih] = useState(0);
    const [lantaiMejaTerpilih , setLantaiMejaTerpilih] = useState(0);
    const [dineIn , setDineIn] = useState(false);
    const [page , setPage] = useState("List Meja");
    const [dataMeja,setDataMeja] = useState([]);
    const [tampilMeja, setTampilMeja] = useState([]);
    const [refreshMeja , setRefreshMeja] = useState(false);
    const [loadingMeja , setLoadingMeja] = useState(false);

    function mencari1DataMeja(meja_id){
        const data1Meja = dataMeja.find((meja) =>{
            return meja.meja_id === meja_id
        });
        return data1Meja;
    }

    /* FETCH DATA MEJA */
    useEffect(() => {
        const dataMeja = async() =>{
            try{
                const response = await axios.get("/api/meja/ambilSemuaData");
                setDataMeja(response.data);
                const dataMejaFilter = response.data.filter((meja) =>{
                    return meja.meja_lantai === "Lantai 1";
                });
                setTampilMeja(dataMejaFilter);
            }
            catch(error){
                console.log(error);
            }
            finally{
                setLoadingMeja(true);
            }
        }
        dataMeja();
    },[refreshMeja]);

    return(
        <MejaContext.Provider 
            value={{
                mejaTerpilih , setMejaTerpilih,
                lantaiMejaTerpilih, setLantaiMejaTerpilih,
                dineIn , setDineIn,
                page , setPage,
                dataMeja , setDataMeja,
                tampilMeja , setTampilMeja,
                refreshMeja , setRefreshMeja,
                mencari1DataMeja,
                loadingMeja , setLoadingMeja
        }}>
            {children}
        </MejaContext.Provider>
    );

}

export function useMeja() {
    return useContext(MejaContext);
}