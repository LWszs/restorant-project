import FormatLengkap from "../reusable/RupiahFormat";

function PaymentQueue({orders_id,orderItems_quantity,product_name,product_img,orderItems_price}){
    return(
        <figure className="flex items-center gap-2 p-1 border-b border-gray-300">
            <img src={`/food/${product_img}.webp`} alt={product_name} width={50} className="rounded-2xl"/>
            <figcaption className="text-sm flex items-center justify-between w-full gap-3">
                <div className="flex flex-col">
                    <p className="truncate whitespace-nowrap">{product_name}</p>
                    <p className="text-xs">{orderItems_price}</p>
                </div>
                <div className="flex flex-col items-end text-xs">
                    <p>{FormatLengkap(orderItems_quantity * orderItems_price)}</p>
                    <p>x{orderItems_quantity}</p>
                </div>
            </figcaption>
        </figure>
    );
}

export default PaymentQueue;