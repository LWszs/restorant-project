import { useMeja } from "../DataContext/MejaContext";


function TableListSemua(){

    const {dataMeja} = useMeja();
    const styleTh = "p-2"

    function warnaCek(status){

        if (status === "Tersedia"){
            return "text-black";
        }
        else if (status === "Terpilih"){
            return "text-black-green";
        }
        else{
            return "text-red-800"
        }

    }

    const listMejaSemua = dataMeja.map( (meja) => {
        const date = new Date(meja.meja_orderAt);
        const orderAt = date.toLocaleString("id-Id",{timeZone : "Asia/Jakarta"});
        return(

            <tr key={meja.meja_id} className="border-b border-gray-300">
                <th className={`${styleTh}`}>{meja.meja_id}</th>
                <th className={`${styleTh}`}>{meja.meja_orderAt === null ? "Belum Order" : orderAt}</th>
                <th className={`${styleTh} ${warnaCek(meja.meja_status)}`}>{meja.meja_status}</th>
                <th className={`${styleTh}`}>{meja.meja_jumlahKursi}</th>
            </tr>

        );
    } )

    return(

        <section className="bg-gray-100 shadow-2xl rounded-2xl m-2 p-2 flex justify-center">

            <table className="text-sm">

                <thead className="border-b">
                    <tr>
                        <th className={`${styleTh}`}>Meja Id</th>
                        <th className={`${styleTh}`}>Waktu Order</th>
                        <th className={`${styleTh}`}>Status</th>
                        <th className={`${styleTh}`}>Kapasitas</th>
                    </tr>
                </thead>
                <tbody>
                    {listMejaSemua}
                </tbody>

            </table>

        </section>

    );

}

export default TableListSemua;