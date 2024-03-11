import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';
import { CostExplorer } from 'aws-sdk';


class jobApiModel extends BaseModel {

    constructor({ db, logger, commonConstants, commonHelpers }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.commonHelpers = commonHelpers
    }

    /** 
        Function to fetch driver list
        @query  Where condition
    */

    async getDriverList(req, id) {
        var currentDate = new Date(req.query.availability_date);

        /** Create an array to store the names of the days */
        var daysOfWeek = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];


        /** Get the current day of the week (0 = Sunday, 1 = Monday, ..., 6 = Saturday) */

        var currentDayIndex = currentDate.getDay();

        /** Get the name of the day using the current day index */
        var currentDayName = daysOfWeek[currentDayIndex];

        let vehicle_type_id = await this.commonHelpers.decrypt(req.query.vehicle_type_id);
        let categories_type_id = await this.commonHelpers.decrypt(req.query.category_type_id);

        let query = { "categories.id": categories_type_id, "dps.vehicle_type_id": vehicle_type_id };

        try {

            const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
            const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
          
            var source_latitude = req.query.source_latitude;
            var source_longitude = req.query.source_longitude;

            const distanceColumn = source_latitude && source_longitude ?
                `HaversineDistance('${source_latitude}', '${source_longitude}', latitude, longitude) AS distance` :
                'NULL AS distance';

            const column = `(CASE WHEN(image != "" ) THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/',image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg'
                END ) AS image,driver_avail.time_slots,users.email,users.id,users.first_name,users.last_name,users.radius,${distanceColumn}`;

           
            const prepareQuery = this.db(`${tableConstants.C2C_DRIVER_SERVICES} as ds`)

            prepareQuery.select(this.db.raw(column))

            prepareQuery.innerJoin(`${tableConstants.C2C_USERS} as users`, "ds.driver_id", "users.id")

            prepareQuery.innerJoin(`${tableConstants.C2C_CATEGORIES} as categories`, "categories.id", "ds.category_id")

            prepareQuery.innerJoin(`${tableConstants.C2C_USER_VEHICLES} as uv`, "uv.user_id", "users.id")

            prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_PRICE_SETTING} as dps`, "dps.driver_id", "users.id")

            prepareQuery.innerJoin(`${tableConstants.C2C_USER_LOCATION} as user_location`, "user_location.user_id", "users.id");

            prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_AVAILABILITY} as driver_avail`, "driver_avail.driver_id", "users.id");
            prepareQuery.where(query)
            prepareQuery.andWhere({ "days": currentDayName })
            // prepareQuery.andWhere('start_time', '<', req.query.availability_time);
            // prepareQuery.andWhere('end_time', '>', req.query.availability_time);

            // prepareQuery.whereRaw(`JSON_EXTRACT(driver_avail.time_slots, '$[*].start_time') <= ?`, [req.query.availability_time])
            // prepareQuery.whereRaw(`JSON_EXTRACT(driver_avail.time_slots, '$[*].end_time') >= ?`, [req.query.availability_time])


            prepareQuery.whereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[0].start_time')) <= '${req.query.availability_time}'
            AND JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[0].end_time')) >= '${req.query.availability_time}'
        OR (JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[1].start_time')) <= '${req.query.availability_time}'
            AND JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[1].end_time')) >= '${req.query.availability_time}')`)


            prepareQuery.groupBy('users.id')
            prepareQuery.havingRaw('distance <= radius');

            console.log("query", prepareQuery.toString())
            if (id == undefined) {

                let resultData = prepareQuery.then(async (res) => {

                    if (resultData != undefined) {

                        for (let index = 0; index < res.length; index++) {
                            
                            res[index].amount = await this.driverCalculation(res[index], req);
                            res[index].avg_rating = 0;
                            res[index].id = await this.commonHelpers.encrypt(res[index].id);
                            delete res[index].radius;
                            delete res[index].distance;
                            delete res[index].time_slots;
                        }

                        return await res;
                    } else {
                        return resultData;

                    }
                });


                return resultData;
            } else {
                prepareQuery.andWhere({ "ds.driver_id": await this.commonHelpers.decrypt(id)})
                prepareQuery.first()
                let resultData = prepareQuery.then(async (row) => {
                    if (resultData != undefined) {
                        row.amount = await this.driverCalculation(row, req);
                        row.avg_rating = 0;
                        row.rating_array = [];


                        delete row.radius;
                        delete row.distance;
                        delete row.time_slots;
                        delete row.id;


                        return await row;
                    } else {
                        return resultData;

                    }
                });

                return resultData;
            }

        } catch (error) {
            return error;
        }

    }

    async driverCalculation(result, req) {
        
        let id = result.id;
        let  sourceToDrivermiles = result.distance.toFixed();
        let totalAmount = "";
        var Arrivalmiles;
        let totalmilleageData = req.query.totalmilleage; /** Total miles */
        let totalStopaageCount = 2; /** Total count of stop  */

        /** Amount related variables */
        let arrivalMilesAmount = 0;
        let totalmilleageAmount = 0;
        let totalStoppageAmount = 0;
        let getSourceStairsAmount = 0;
        let getDestibationStairsAmount = 0;
        let packingAmount = 0;
        let getDriverHelpAmount = 0;
        let totalOutOfHoursAmount = 0;

        let vehicle_type_id = await this.commonHelpers.decrypt(req.query.vehicle_type_id);
        let helper_id = await this.commonHelpers.decrypt(req.query.helper_id);
        let source_floor_id = await this.commonHelpers.decrypt(req.query.source_floor_id);
        let destination_floor_id = await this.commonHelpers.decrypt(req.query.destination_floor_id);

        let beforeMilesData = await this.fetchObjWithSingleRecord( { 'vehicle_type_id': 1, 'price_type': this.commonConstants.PRICE_TYPE.MILES_BEFORE_RUNNING_MILEAGE, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        /** Get Arrival miles after remove free miles */
        if (beforeMilesData != undefined && beforeMilesData != "") {
            Arrivalmiles = sourceToDrivermiles - beforeMilesData.price_value;

        }
        console.log('Arrivalmiles', Arrivalmiles);

        /** Get amount of arrival miles */
        let arrivalMilesAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": vehicle_type_id, 'price_type': this.commonConstants.PRICE_TYPE.ARRVIVAL_RUNNING_MILLEAGE, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        console.log('arrivalMilesAmountData', arrivalMilesAmountData);

        if (arrivalMilesAmountData != undefined && arrivalMilesAmountData != "") {
            arrivalMilesAmount = Arrivalmiles.toFixed(2) * arrivalMilesAmountData.price_value;

        }

        /** Get Amount of per milleage */
        let getMilesAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": vehicle_type_id, 'price_type': this.commonConstants.PRICE_TYPE.MILLEAGE, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);
        

        if (getMilesAmountData != undefined && getMilesAmountData != "") {
            totalmilleageAmount = totalmilleageData * getMilesAmountData.price_value;

        }

        // console.log('result', result.start_time);
        /** Out of hours charge 07:00 AM to after 19:00 PM */

        // Parse the time_slots JSON string to JavaScript array
        let timeSlots = JSON.parse(result.time_slots);
       
        // Check if any time slot satisfies the condition
        let hasMatchingSlot = timeSlots.some(slot => {
            return slot.start_time > '19:00:00';
        });
        
        // if (req.query.availability_time > '19:00:00' && result.start_time > '19:00:00') {  
            if (req.query.availability_time > '19:00:00' && hasMatchingSlot) {  
              
            /** Get Amount of out of hours */
            let getOutOfHoursAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id":vehicle_type_id , 'price_type':this.commonConstants.PRICE_TYPE.Out_Of_HOURS, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

            console.log('getOutOfHoursAmountData', getOutOfHoursAmountData);

            if (getOutOfHoursAmountData != undefined && getOutOfHoursAmountData != "") {

                totalOutOfHoursAmount = getOutOfHoursAmountData.price_value;

            }

        }
        
        /** Get Amount of stoppage */
        let getStoppageAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id":vehicle_type_id , 'price_type':this.commonConstants.PRICE_TYPE.STOPPAGE, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        if (getStoppageAmountData != undefined && getStoppageAmountData != "") {

            totalStoppageAmount = totalStopaageCount * getStoppageAmountData.price_value;

        }
        /**  Driver helping data */
        var getDriverData = await this.fetchFirstObj({ 'id': helper_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.HEPLERS }, tableConstants.C2C_MASTER_DATA);


        /** Get Amount of stairs for source floors */
        if (getDriverData != undefined && getDriverData != "" && getDriverData.value_code ==this.commonConstants.DRIVER_TYPE.DRIVER_HELPER) {

            var helpertype = this.commonConstants.DRIVER_TYPE.DRIVER_HELPER;

        } else if (getDriverData != undefined && getDriverData != "" && getDriverData.value_code ==  this.commonConstants.DRIVER_TYPE.DRIVER_2_HELPER) {
            helpertype = this.commonConstants.DRIVER_TYPE.DRIVER_2_HELPER;


        } else if (getDriverData != undefined && getDriverData != "" && getDriverData.value_code == this.commonConstants.DRIVER_TYPE.NO_HELP_REQUIRED) {
            helpertype = this.commonConstants.DRIVER_TYPE.NO_HELP_REQUIRED;

            

        } else {
            helpertype = this.commonConstants.DRIVER_TYPE.DRIVER_ASSISTANCE;
        }

        let getDriverAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": vehicle_type_id, 'price_type': helpertype, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        if (getDriverAmountData != undefined && getDriverAmountData != "") {

            if(helpertype == this.commonConstants.DRIVER_TYPE.DRIVER_2_HELPER){
                getDriverHelpAmount = getDriverAmountData.price_value * 2;

            }else{
                getDriverHelpAmount = getDriverAmountData.price_value;

            }
        }

        if (req.query.is_source_lift == 'false') {

            /** Check source floor id exists or not  */
            var getSourceFloorId = await this.fetchFirstObj({ 'id': source_floor_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.FLOORS }, tableConstants.C2C_MASTER_DATA);

            /** Get Amount of stairs for source floors */
            if (getSourceFloorId != undefined && getSourceFloorId != "") {

                let getSourceStairsAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": vehicle_type_id, 'price_type':  this.commonConstants.PRICE_TYPE.STAIR_CHARGE, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

                if (getSourceStairsAmountData != undefined && getSourceStairsAmountData != "") {

                    getSourceStairsAmount = getSourceFloorId.value_code * getSourceStairsAmountData.price_value;


                }
            } else {
                return false
            }
        }
        if (req.query.is_destination_lift == 'false') {
            /** Get destination floors id  */
            var getDestinationFloorId = await this.fetchFirstObj({ 'id': destination_floor_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.FLOORS }, tableConstants.C2C_MASTER_DATA);

            /** Get Amount of stairs for source floors */
            if (getDestinationFloorId != undefined && getDestinationFloorId != "") {

                let getDestinationStairsAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": vehicle_type_id, 'price_type': this.commonConstants.PRICE_TYPE.STAIR_CHARGE, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);


                if (getDestinationStairsAmountData != undefined && getDestinationStairsAmountData != "") {

                    getDestibationStairsAmount = getDestinationFloorId.value_code * getDestinationStairsAmountData.price_value;


                }
            } else {
                return false
            }
        }

        /** Get packing amount  */
        if (req.query.is_packing == 'true') {
            let getPackingAmount = await this.fetchObjWithSingleRecord({ "vehicle_type_id": vehicle_type_id, 'price_type':  this.commonConstants.PRICE_TYPE.PACKING_PRICE, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

            if (getPackingAmount != undefined && getPackingAmount != "") {

                packingAmount = getPackingAmount.price_value;


            }
        }


        console.log('arrivalMilesAmount',arrivalMilesAmount);
        console.log('totalmilleageAmount',totalmilleageAmount);
        console.log('totalStoppageAmount',totalStoppageAmount);
        console.log('getDriverHelpAmount',getDriverHelpAmount);
        console.log('getSourceStairsAmount',getSourceStairsAmount);
        console.log('getDestibationStairsAmount',getDestibationStairsAmount);
        console.log('packingAmount',packingAmount);

        console.log('Number(arrivalMilesAmount) + Number(totalmilleageAmount)',Number(arrivalMilesAmount) + Number(totalmilleageAmount))

        totalAmount = Number(arrivalMilesAmount) + Number(totalmilleageAmount) +Number(totalOutOfHoursAmount)+ Number(totalStoppageAmount) + Number(getDriverHelpAmount) + Number(getSourceStairsAmount) + Number(getDestibationStairsAmount) + Number(packingAmount);
        console.log('totalAmount', totalAmount);

        return totalAmount;

    }

    /** 
      function to fetch job list
      @query  where condition
    */
    async jobList(query = {}, whereinkey, wherein = [], categoryArray = "", date, offset = "") {

        // Define the columns to be selected
        const column = ["job.id", "job.source_location", "job.source_latitude", "job.source_longitude", "job.destination_location", "job.destination_latitude", "job.destination_longitude", "job.availability_date", "job.availability_time",
            "job.job_status", "job.request_status", "v.vehicle_name as vehicle_type_name", "job.category_id", "md1.value_name as helper", "md2.value_name as source_floor_name", "md3.value_name as destination_floor_name", "c.name as category_name",
            this.db.raw(`JSON_LENGTH(add_stop) as stopCount`), "c1.name as innercategory", "c2.name as subcategory"];

        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`)
            .select(column)

            .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as v`, "v.id", "job.vehicle_type_id")

            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md1`, function () {
                this.on("md1.id", "job.helper_id"); // Helper join
            })
            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md2`, function () {
                this.on("md2.id", "job.source_floor_id"); // Source floor join
            })
            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md3`, function () {
                this.on("md3.id", "job.destination_floor_id"); // Destination floor join
            })

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "job.category_id")

            .innerJoin(`${tableConstants.C2C_JOB_ITEMS} as job_item`, "job_item.job_id", "job.id")


            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c1`, function () {
                this.on("c1.parent_id", "job_item.category_id");
            })

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c2`, function () {
                this.on("c2.parent_id", "job.category_id");
            })

            .where(query)
            .orderBy("job.created_at", "DESC")
        // .groupBy("job_item.id");
       
        if (wherein.length > 0) {
            prepareQuery = prepareQuery.whereIn(whereinkey, wherein);

        }
        //For date filter
        if (date !== undefined && date !== "") {
            prepareQuery.whereRaw(`date(job.created_at) = '${date}'`)
        }
        // For category filter
        if (categoryArray.length > 0) {
            prepareQuery.whereIn('job.category_id', categoryArray);
        }

        //If offset not empty
        if( offset ) {
            let limit = 10
            prepareQuery.offset(offset).limit(limit);
        }

        // console.log(prepareQuery.toString());
        prepareQuery = prepareQuery.then((res) => {
            return res;
        });
        return prepareQuery;
    }

    async getJobItem(query) {

        try {
            
            // Define the columns to be selected
            const column = ["quantity", "width", "height", "depth", "unit", "estimated_weight", "weight_unit", "c1.name as subcategory", "c2.name as inner_sub_category"];
      
            const res = this.db(`${tableConstants.C2C_JOB_ITEMS} as job_item`)
              .select(column)
           
            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c1`, function () {
                this.on("c1.id", "job_item.category_id");
            })

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c2`, function () {
                this.on("c2.id", "job_item.item_id");
            })
              .where(query)
      
            const result = await res;
            return result;
      
          } catch (error) {
            return error;
          }
    }

}
module.exports = jobApiModel;