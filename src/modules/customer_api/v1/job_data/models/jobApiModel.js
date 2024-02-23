import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';


class jobApiModel extends BaseModel {

    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
    }

    /** 
        Function to fetch driver list
        @query  Where condition
    */
    async getDriverList(req) {

        let query = { "categories.id": 2,"dps.vehicle_type_id":1 };

        try {
            const folderPath = this.commonConstants.VEHICLE.FILE_UPLOAD_PATH;

            /** Define the columns to be selected */
            const column = [
                "users.id",
                "users.first_name",
                "users.last_name",
                // this.db.raw(`IF(uv.vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', uv.vehicle_image), uv.vehicle_image) AS vehicle_image`)
            ];
            const res = this.db(`${tableConstants.C2C_DRIVER_SERVICES} as ds`)
            .select(column)
            .innerJoin(`${tableConstants.C2C_USERS} as users`, "ds.driver_id", "users.id")
            .innerJoin(`${tableConstants.C2C_CATEGORIES} as categories`, "categories.id", "ds.category_id")
            .innerJoin(`${tableConstants.C2C_USER_VEHICLES} as uv`, "uv.user_id", "users.id")
            .innerJoin(`${tableConstants.C2C_DRIVER_PRICE_SETTING} as dps`, "dps.vehicle_type_id", "uv.vehicle_type_id")
            .where(query)
            .groupBy('users.id')

            res = res.then((res) => {

                res.map((result)=>{
                    this.driverCalculation(result.id,req)

                })


               
                // return res;
            });

           


        } catch (error) {
            return error;
        }

    }

    async driverCalculation(id,req){
        
        let total_amount ="";
        var Arrivalmiles ;
        let sourceToDrivermiles = 15;
        let arrivalMilesAmount

        let beforeMilesData = await this.fetchObjWithSingleRecord({ "vehicle_type_id":1,'price_type' :'miles_before_running_mileage','driver_id': id},["price_value"],tableConstants.C2C_DRIVER_PRICE_SETTING);


        /** Get Arrival miles after remove free miles */
        if(beforeMilesData != undefined && beforeMilesData != ""){
            Arrivalmiles = sourceToDrivermiles - beforeMilesData.price_value;

        }


        console.log('Arrivalmiles', Arrivalmiles);

        /** Get amount of arrival miles */

        let arrivalMilesAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id":1,'price_type' :'arrvival_running_milleage','driver_id': id},["price_value"],tableConstants.C2C_DRIVER_PRICE_SETTING);


        if(arrivalMilesAmountData != undefined && arrivalMilesAmountData != ""){
            arrivalMilesAmount = Arrivalmiles * arrivalMilesAmountData.price_value;

        }else{
            arrivalMilesAmount = 0;
        }

        console.log('arrivalMilesAmount', arrivalMilesAmount);


        




    }

    /** 
       function to fetch driver data
       @query  where condition
   */
    async getUserData(query) {
        try {
            const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;

            // Define the columns to be selected
            const column = [
                "first_name",
                "last_name",
                "email",
                "dial_code",
                "phone_number",
                this.db.raw(`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', image), image) AS profile_image`)
            ];

            const res = this.db(`${tableConstants.C2C_USERS}`)
                .select(column)
                .where(query)

            const result = await res;
            return result[0];

        } catch (error) {
            return error;
        }

    }
}

module.exports = jobApiModel;