import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useMeja } from "../DataContext/MejaContext";

function cekPage(pageNow){

    const {page } = useMeja();
    const navigate = useNavigate();

    useEffect(() =>{
        if (pageNow === false){
            pageNow = "Take Away";
        }

        if (pageNow === true){
            return;
        }
        else if(page !== pageNow){
            navigate("/");
        }

    });

}

export default cekPage;