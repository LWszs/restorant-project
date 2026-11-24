import { Outlet } from "react-router-dom";
import HeaderEmployee from '../Header/HeaderEmployee.jsx'
import { OrderProvider } from "../DataContext/OrderContext.jsx";
import { MejaProvider } from "../DataContext/MejaContext.jsx";


function EmployeeLayout(){

    return(

        <MejaProvider>
            <OrderProvider className="flex h-dvh w-dvw flex-col overflow-auto">
                <HeaderEmployee/>

                <div className="min-h-0 min-w-0 flex-1">

                    <Outlet />

                </div>
            </OrderProvider>
        </MejaProvider>

    );


}

export default EmployeeLayout;