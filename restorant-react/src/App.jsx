import EmployeeLayout from './Layout/EmployeeLayout.jsx';
import InsideLayout from './Layout/InsideLayout.jsx';
import TablePicker from './TablePicker/TablePicker.jsx';
import Payment from "./Payment/Payment.jsx";
import Login from './Login/Login.jsx';
import Profile from './Profile.jsx';
import {Routes,Route} from 'react-router-dom'
import FoodOrder from './FoodOrder/FoodOrder.jsx';
import NotFound from './NotFound.jsx';
import QrPay from './QrPay.jsx';
import { Toaster } from "sonner";

function App(){


  return(

    <>
      <Toaster position='top-center' richColors/>
      <Routes>
        <Route path='/Login' element={<Login/>}/>

        <Route element={<EmployeeLayout/>}>
          <Route index element={<TablePicker/>}/>
          <Route path='/FoodOrder' element={<FoodOrder/>}/>
          <Route path='/Payment/:orderType/:mejaId?' element={<Payment/>}/>
        </Route>
        
        <Route element={<InsideLayout/>}>
          <Route path='/Profile' element={<Profile/>}/>
        </Route>

        <Route path='/NotFound' element={<NotFound/>}/>
        <Route path='*' element={<NotFound/>}/>
        <Route path='/QrPayment/:orderType/:orderId' element={<QrPay/>}/>
      </Routes>
    </>

  );

}

export default App