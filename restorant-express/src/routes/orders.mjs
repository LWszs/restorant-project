import {Router} from 'express';
import isAuthenticated from '../utils/middleware.mjs';
import pool from '../db.mjs';
import crypto from 'crypto';

const orders = Router();

orders.post( '/api/order/orderAdd' , isAuthenticated , async(request , respond)=>{

    let {meja_id,custName} = request.body;
    const employee_id = request.user.employee_id;
    let typeMeja;
    let totalPrice;
    
    const connection = await pool.getConnection();
    try{

        await connection.beginTransaction();

        await connection.query("SELECT * FROM orderCart WHERE orderCart_employee = ? FOR UPDATE", [employee_id]);

        const queryGet = `
            SELECT * FROM orderCart_view 
            WHERE orderCart_employee = ?
        `;

        const [rowGetOrder] = await connection.query(queryGet,[employee_id]);
        
        if (rowGetOrder.length <= 0){
            throw new Error("Error");
        }

        if (meja_id){
            typeMeja = "Dine In";
        }
        else{
            typeMeja = "Take Away";
        }

        const querySearch = `
            SELECT (SUM(total_price)) 
            AS totalPriceOrder FROM orderCart_view 
            WHERE orderCart_employee = ?
        `;
        const [rowSelect] = await connection.query(querySearch,[employee_id]);
        totalPrice = rowSelect[0].totalPriceOrder;
        
        const queryInsertOrder = `
            INSERT INTO orders (
                orders_type,
                orders_mejaId,
                orders_customerName,
                orders_employeeId,
                orders_totalPrice,
                orders_status,
                orders_token
            ) VALUES (?,?,?,?,?,?,?)
        `;

        const token = crypto.randomBytes(32).toString('hex');

        const [result] = await connection.query(queryInsertOrder,[
            typeMeja,
            meja_id ?? null,
            custName ?? null,
            employee_id,
            totalPrice,
            "Pending",
            token
        ]);

        const queryInsertOrderItems = `
            INSERT INTO orderItems (
                orderItems_ordersId,
                orderItems_productId , 
                orderItems_price , 
                orderItems_quantity
            ) VALUES ?`;
        
        const rowItems = rowGetOrder.map((order) => {
            return [
                result.insertId,
                order.product_id, 
                order.product_price , 
                order.orderCart_quantity
            ]
        });

        await connection.query(queryInsertOrderItems , [rowItems]);

        const queryDelete = `
            DELETE FROM orderCart
            WHERE orderCart_employee = ?
        `;

        await connection.query(queryDelete, [employee_id]);


        await connection.commit();
        respond.sendStatus(200);

    }
    catch(error){
        console.log(error);
        await connection.rollback();
        respond.sendStatus(500);
    }
    finally{
        connection.release();
    }


});

orders.get('/api/order/getOrder' , isAuthenticated , async(request , respond) =>{
    try{
        const querySelectMeja = `
            SELECT * FROM orderView
            WHERE orders_status = ?
        `;
        const [row] = await pool.query(querySelectMeja,["Pending"]);
        respond.send(row).status(200);
    }
    catch(error){
        respond.sendStatus(400);
    }

});

orders.post('/api/order/payment/DineIn' , isAuthenticated ,async(request,respond) => {
    let {mejaId , paymentMethod} = request.body;
    mejaId = Number(mejaId);
    const employee_id = request.user.employee_id;

    if (paymentMethod !== "Qris" && paymentMethod !== "Card" && paymentMethod !== "Cash"){
        return respond.sendStatus(400);
    }

    if (typeof(mejaId) !== "number" || mejaId <= 0){
        return respond.sendStatus(400);
    }

    const connection = await pool.getConnection();
    try{
        connection.beginTransaction();

        /* MENGAMBIL DATA ORDER */
        await connection.query("SELECT * FROM orders WHERE orders_mejaId = ? FOR UPDATE", [mejaId]);

        const querySelect = `
            SELECT * FROM orderview
            WHERE orders_mejaId = ? AND orders_status = ?
        `;
        const [orderData] = await connection.query(querySelect, [mejaId , "Pending"]);

        /* MENGECEK DATA */

        if (orderData.length <= 0) return respond.sendStatus(404);


        /* DATA BARU FETCH*/
        const ordersId = orderData[0].orders_id;
        const subtotal = orderData[0].orders_totalPrice;
        const tax = (11 / 100) * subtotal;
        const service = (5 / 100) * subtotal;

        /* MENGUPDTE STATUS */

        const queryUpdate = `
            UPDATE orders
            SET orders_status = ?
            WHERE orders_id = ?
        `;
        await connection.query(queryUpdate,["Paid",ordersId]);

        /* INSERT KE HISTORY */
        const queryInsert = `
            INSERT INTO orderHistory (
                orderHistory_ordersId,
                orderHistory_paymentMethod,
                orderHistory_subTotal,
                orderHistory_tax,
                orderHistory_service,
                orderHistory_confirmById
            )
            VALUES (?,?,?,?,?,?)
        `;
        await connection.query(queryInsert,[ordersId , paymentMethod, subtotal , tax , service , employee_id]);

        /* STATUS MEJA MENJADI KOSONG */
        const queryUpdateMeja = `
            UPDATE meja
            SET meja_status = ? , meja_orderAt = ?
            WHERE meja_id = ?
        `;
        await connection.query(queryUpdateMeja , ["Tersedia",null,mejaId]);

        await connection.commit();
        return respond.sendStatus(200);
    } 
    catch(error){
        console.log(error);
        await connection.rollback();
        respond.sendStatus(400);
    }
    finally{
        connection.release();
    }
});

orders.post('/api/order/payment/TakeAway', isAuthenticated ,async(request , respond) =>{

    /* DATA AWAL */
    const connection = await pool.getConnection();
    const {paymentMethod , namaCust} = request.body;
    const employee_id = request.user.employee_id;

    /* VALIDASI DATA */
    if (paymentMethod !== "Qris" && paymentMethod !== "Card" && paymentMethod !== "Cash"){
        return respond.sendStatus(400);
    }

    if (typeof(namaCust) !== "string" || namaCust.trim().length<= 0){
        return respond.sendStatus(400);
    }

    const isValid = /^[a-zA-Z\s]+$/.test(namaCust.trim());
    if (!(isValid)){
        return respond.sendStatus(400);
    }

    try{
        connection.beginTransaction();

        /* MENGECEK ORDER DARI EMPLOYEE YAG LOGIN */
        const querySelectOrderCart = `
            SELECT * FROM ordercart_view 
            WHERE orderCart_employee = ?
        `;
        const [dataOrderCart] = await connection.query(querySelectOrderCart , [employee_id]);
        
        /* MENGECEK APAKAH ADA ORDER CART*/
        if (dataOrderCart.length <= 0) return respond.sendStatus(404);

        /* MENGAMBIL TOTAL PRICE DARI SEMUA ORDER CART */

        const queryTotalPriceOrder = `
            SELECT (SUM(total_price)) AS totalPriceOrder 
            FROM orderCart_view 
            WHERE orderCart_employee = ?
        `;
        const [rawDataTotalPrice] = await connection.query(queryTotalPriceOrder , [employee_id]);
        const totalPriceOrder = rawDataTotalPrice[0].totalPriceOrder;

        /* INSERT KE ORDER */

        const queryInsertOrder = `
            INSERT INTO orders (
                orders_type,
                orders_customerName,
                orders_employeeId,
                orders_totalPrice,
                orders_status
            ) VALUES (?,?,?,?,?)
        `;
        const [orderId] = await connection.query(queryInsertOrder,[
            "Take Away",
            namaCust,
            employee_id,
            totalPriceOrder,
            "Paid"
        ]);

        /* INSERT KE ORDER ITEMS */

        const queryInsertOrderItems = `
            INSERT INTO orderItems (
                orderItems_ordersId,
                orderItems_productId,
                orderItems_price,
                orderItems_quantity
            ) VALUES ?
        `;
        const orderItems = dataOrderCart.map((order) => {
            return [
                orderId.insertId,
                order.product_id,
                order.product_price,
                order.orderCart_quantity
            ]
        });
        await connection.query(queryInsertOrderItems, [orderItems]);

        /* INSERT KE HISTORY */
        const queryInsertHistory = `
            INSERT INTO orderHistory (
                orderHistory_ordersId,
                orderHistory_paymentMethod,
                orderHistory_subtotal,
                orderHistory_tax,
                orderHistory_service,
                orderHistory_confirmById
            ) VALUES (?,?,?,?,?,?)
        `;
        const tax = (11/100) * totalPriceOrder;
        const service = (5/100) * totalPriceOrder
        await connection.query(queryInsertHistory, [
            orderId.insertId,
            paymentMethod,
            totalPriceOrder,
            tax,
            service,
            employee_id
        ]);

        /* HAPUS ORDER CART */

        const queryDeleteOrderCart = `
            DELETE FROM orderCart 
            WHERE orderCart_employee = ?
        `
        await connection.query(queryDeleteOrderCart , [employee_id]);

        /* SELESAI */

        await connection.commit();        
        return respond.sendStatus(200);
    }
    catch(error){
        console.log(error);
        await connection.rollback();
        return respond.sendStatus(400);
    }
    finally{
        connection.release();
    }
});

orders.get('/api/order/getToken' , isAuthenticated , async(request,respond) =>{
    try{
        const {mejaId} = request.query;
        
        const querySelectOrder = `
            SELECT * FROM orderview
            WHERE orders_mejaId = ? AND orders_status = ?
        `;
        const [dataOrder] = await pool.query(querySelectOrder,[mejaId,"Pending"]);

        if (dataOrder.length <= 0) return respond.sendStatus(404);

        const token = dataOrder[0].orders_token;

        return respond.send(token).status(200);

    }
    catch(error){
        return respond.sendStatus(400);
    }
})

orders.get('/api/order/getOneOrder', async(request,respond) =>{
    try{
        const {orderToken} = request.query;

        if (orderToken.length < 32 ) return respond.sendStatus(404);

        const querySelectOrder = `
            SELECT * FROM orderview
            WHERE orders_token = ?
        `;
        const [dataOrder] = await pool.query(querySelectOrder,[orderToken]);

        if (dataOrder.length <= 0 ) return respond.sendStatus(404);

        return respond.send(dataOrder).status(200);

    }
    catch{
        return respond.sendStatus(400);
    }
})

export default orders;