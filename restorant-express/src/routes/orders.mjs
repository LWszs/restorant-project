import {Router} from 'express';
import isAuthenticated from '../utils/middleware.mjs';
import pool from '../db.mjs';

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
                orders_paymentMethod,
                orders_status
            ) VALUES (?,?,?,?,?,?,?)`;

        const [result] = await connection.query(queryInsertOrder,[
            typeMeja,
            meja_id ?? null,
            custName ?? null,
            employee_id,
            totalPrice,
            "Pending",
            "Pending"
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
        await connection.rollback();
        respond.sendStatus(500);
    }
    finally{
        connection.release();
    }


});

orders.get('/api/order/getOrder' , isAuthenticated , async(request , respond) =>{

    try{
        const { type , mejaId , custname} = request.query;
        if (type === "Dine In"){
            const querySelectMeja = `
                SELECT * FROM orderView
                WHERE orders_mejaId = ?
            `;
            const [row] = await pool.query(querySelectMeja , [mejaId]);
            respond.send(row).status(200);
        }
        else if (type === "Take Away"){
            const querySelectCust = `
                SELECT * FROM orderView
                WHERE orders_customerName = ?
            `;
            const [row] = await pool.query(querySelectCust, [custname]);
            respond.send(row).status(200);
        }
    }
    catch(error){
        respond.sendStatus(400);
    }

})

export default orders;