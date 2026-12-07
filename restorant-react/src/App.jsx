import {Routes,Route} from 'react-router-dom'
import { Toaster } from "sonner";
import { lazy , Suspense } from 'react';

const EmployeeLayout = lazy(() => import('./Layout/EmployeeLayout.jsx'));
const InsideLayout = lazy(() => import('./Layout/InsideLayout.jsx'));

const TablePicker = lazy(() => import('./TablePicker/TablePicker.jsx'));
const Payment = lazy(() => import("./Payment/Payment.jsx"));
const Login = lazy(() => import('./Login/Login.jsx'));
const Profile = lazy(() => import('./Profile.jsx'));
const FoodOrder = lazy(() => import('./FoodOrder/FoodOrder.jsx'));
const NotFound = lazy(() => import('./NotFound.jsx'));
const QrPay = lazy(() => import('./QrPay.jsx'));


function App(){


  return(

    <>
      <Toaster position='top-center' richColors/>
      <Suspense fallback={<div>Loading...</div>}>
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
          <Route path='/QrPayment/:orderType/:orderId/:customerName?' element={<QrPay/>}/>
        </Routes>
      </Suspense>
    </>

  );

}

export default App