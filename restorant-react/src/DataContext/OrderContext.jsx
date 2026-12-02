import { createContext,useContext, useState , useEffect} from "react";
import axios from "axios";
import { useMeja } from "./MejaContext";

const OrderContext = createContext(null);

export function OrderProvider({children}) {


    const [orderData , setOrderData] = useState([]);
    const [bufferingTotal , setBufferingTotal] = useState(false);
    const [refresh , setRefresh] = useState(false);
    const [totalPrice , setTotalPrice] = useState(0);
    const [infoFoodOrder , setInfoFoodOrder] = useState(false);
    const [orderMeja , setOrderMeja] = useState([]);
    const [loadingMeja , setLoadingMeja] = useState(false);

    function mencari1OrderMeja(meja_id){
        const dataOrderMeja = orderMeja.filter((order) =>{
            return order.orders_mejaId === meja_id
        });
        return dataOrderMeja;
    };

    /* LANGSUNG MENGFETCH DAN MEMUNCULKAN ORDER JIKA TERSEDIA */
    useEffect(() =>{
        const orderCartFetch = async() =>{
            try{
                const responseOrder = await axios.get('/api/orderCart/getAllOrder');
                const responseTotal = await axios.get('/api/orderCart/getTotalPrice');
                setOrderData(responseOrder.data)
                setTotalPrice(responseTotal.data[0].totalPriceOrder);
                setBufferingTotal(false)
            }
            catch(error){
                console.log(error);
            }
        }
        orderCartFetch();
    },[refresh]);

    useEffect(() =>{
        const orderFetch = async() =>{
            try{
                const response = await axios.get(`/api/order/getOrder`,{
                    params : {type: "Dine In"}
                });
                setOrderMeja(response.data)
            }
            catch(error){
                console.log(error)
            }
            finally{
                setLoadingMeja(true);
            }
        }
        orderFetch();
    },[])

    return(
        <OrderContext.Provider 
            value={{
                orderData , setOrderData ,
                bufferingTotal , setBufferingTotal ,
                refresh , setRefresh , 
                totalPrice , setTotalPrice,
                infoFoodOrder , setInfoFoodOrder,
                orderMeja , setOrderMeja,
                mencari1OrderMeja,
                loadingMeja , setLoadingMeja
        }}>
            {children}
        </OrderContext.Provider>
    );

}

export function useOrder() {
    return useContext(OrderContext)
}