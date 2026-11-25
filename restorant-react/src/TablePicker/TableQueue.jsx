import PaymentQueue from "../Payment/PaymentQueue";

function TableQueue({meja_id,meja_status,meja_lantai,meja_jumlahKursi,dataOrderMeja}){

    const orderListMeja = dataOrderMeja.map((order) =>{
        return(
            <li key={order.product_name}>
                <PaymentQueue {...order}/>
            </li>
        );
    })

    return(

        <section>

            <section className="m-2 shadow-2xl bg-gray-100 rounded-2xl p-2 text-sm text-black-green">
                
                <section className="flex justify-between items-center">
                    
                    <p className="text-lg">
                        Status Meja
                    </p>
                    <p className="bg-black-green text-white p-2 rounded-2xl">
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
            
                <section className="m-2 shadow-2xl bg-gray-100 rounded-2xl p-2 text-sm text-black-green">

                    <ul className="flex flex-col gap-2">
                        {orderListMeja}
                    </ul>

                </section>    

            }

        </section>

    );

}

export default TableQueue;