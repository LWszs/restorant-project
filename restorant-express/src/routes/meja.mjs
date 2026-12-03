import pool from "../db.mjs";
import { request, Router } from "express";
import isAuthenticated from "../utils/middleware.mjs";

const meja = Router();

meja.get("/api/meja/ambilSemuaData" , isAuthenticated ,async(request,respond)=>{
    try{
        const query = "SELECT * FROM meja";
        const [row] = await pool.query(query);
        respond.status(200).send(row)
    }
    catch(error){
        respond.sendStatus(400);
    }
});

meja.patch("/api/meja/UpdateStatus" , isAuthenticated , async (request , respond) => {
    try{
        let {meja_id} = request.body;
        const dateTimeNow = new Date();
        const query = `
            UPDATE meja 
            SET meja_status = ? , meja_orderAt = ?
            WHERE meja_id = ?
        `;
        await pool.query(query , ["Terisi", dateTimeNow ,meja_id]);
        respond.sendStatus(200);
    }
    catch(error){
        respond.sendStatus(404);
    }
})

meja.patch("/api/meja/deleteOrder" , isAuthenticated , async (request,respond) =>{
    try{
        const {meja_id} = request.body;
        const queryCek = `
            SELECT * FROM orderView
            WHERE orders_mejaId = ? AND orders_status = ?
        `
        const [row] = await pool.query(queryCek , [meja_id , "Pending"]);

        if (row.length > 0 ){
            return respond.sendStatus(404);
        }
        const queryUpdate = `
            UPDATE meja SET meja_status = ? , meja_orderAt = ?
            WHERE meja_id = ?
        `
        await pool.query(queryUpdate, ["Tersedia", null ,meja_id]);
        return respond.sendStatus(200);
    }
    catch(error){
        console.log(error);
        respond.sendStatus(400);
    }
})

export default meja;
