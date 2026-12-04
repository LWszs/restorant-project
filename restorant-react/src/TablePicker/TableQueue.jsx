import PaymentQueue from "../Payment/PaymentQueue";
import FormatLengkap from "../reusable/RupiahFormat";

function TableQueue({meja_id,meja_status,meja_lantai,meja_jumlahKursi,dataOrderMeja}){

    
    const peraturan1 = dataOrderMeja.length >= 1;

    const lenListOrder =  dataOrderMeja.length - 1;
    const namaMakananTerkahir = peraturan1 ?  dataOrderMeja[lenListOrder].product_name : "";
    const orderListMeja = dataOrderMeja.map((order) =>{
        return(
            <li 
                key={order.orderItems_id} 
                className={`
                    ${namaMakananTerkahir === order.product_name ? "" : "border-b border-gray-300"}
                `}
            >
                <PaymentQueue 
                    quantity={order.orderItems_quantity}
                    product_name={order.product_name}
                    product_img={order.product_img}
                    price={order.orderItems_price}
                />
            </li>
        );
    });

    const date = peraturan1 ? new Date(dataOrderMeja[0].orders_orderAt) : "";
    const totalPrice = peraturan1 ? dataOrderMeja[0].orders_totalPrice : "";
    const waktuOrder = date.toLocaleString("id-ID",{timeZone: "Asia/Jakarta"});

    return(

        <section>

            <section className="m-2 shadow-2xl bg-gray-100 rounded-2xl p-2 text-sm text-black-green">
                
                <section className="flex justify-between items-center">
                    
                    <p className="text-lg">
                        Status Meja
                    </p>
                    <p className={`
                        p-2 rounded-2xl
                        ${meja_status === "Terisi" ? "bg-amber-500 text-black" : "bg-black-green text-support"}
                    `}>
                        {meja_status}
                    </p>

                </section>

                <hr className="m-2"/>

                <section className="flex justify-evenly rounded-2xl">

                    <div className="bg-support rounded-2xl p-2 w-[40%]">
                        <p className="text-xs opacity-70">Kapasitas</p>
                        <p>{meja_jumlahKursi} Orang</p>
                    </div>

                    <div className="bg-support rounded-2xl p-2 w-[40%] ">
                        <p className="text-xs opacity-70">Area</p>
                        <p>{meja_lantai}</p>
                    </div>

                </section>

            </section>

            {meja_status === "Terisi" && 
            
                <section className="
                    flex flex-col gap-2 h-[50vh]
                    m-2 shadow-2xl bg-gray-100 rounded-2xl p-2 text-sm text-black-green
                ">
                    <header>
                        <h2>
                            Order At : {waktuOrder}
                        </h2>
                    </header>
                    <hr/>
                    <ul className={`
                        flex flex-col flex-1 overflow-y-auto
                        ${(lenListOrder + 1) <= 0 ? 
                            "justify-center items-center" 
                            : 
                            ""
                        }
                    `}>
                        {(lenListOrder + 1) > 0 ? 
                            orderListMeja
                            : 
                            "Belum ada Pesanan"
                        }
                    </ul>
                    <hr />
                    <footer>
                        <p>Total Price :{FormatLengkap(totalPrice)}</p>
                    </footer>
                </section>    

            }

        </section>

    );

}

export default TableQueue;