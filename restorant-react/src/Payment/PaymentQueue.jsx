import FormatLengkap from "../reusable/RupiahFormat";

function PaymentQueue({quantity,product_name,product_img,price,}){
    return(
        <figure className="flex items-center gap-2 p-1">
            <img src={`/food/${product_img}.webp`} alt={product_name} width={50} className="rounded-2xl"/>
            <figcaption className="text-sm flex items-center justify-between w-full gap-3">
                <div className="flex flex-col">
                    <p className="truncate whitespace-nowrap">{product_name}</p>
                    <p className="text-xs">{FormatLengkap(price)}</p>
                </div>
                <div className="flex flex-col items-end text-xs">
                    <p>{FormatLengkap(quantity * price)}</p>
                    <p>x{quantity}</p>
                </div>
            </figcaption>
        </figure>
    );
}

export default PaymentQueue;