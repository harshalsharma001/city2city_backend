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

        let query = { "categories.id": 2, "dps.vehicle_type_id": 1 };

        try {
            const folderPath = this.commonConstants.VEHICLE.FILE_UPLOAD_PATH;

            /** Define the columns to be selected */
            const column = [
                "users.id",
                "users.first_name",
                "users.last_name",
            ];

            const res = this.db(`${tableConstants.C2C_DRIVER_SERVICES} as ds`)

                .select( `HaversineDistance('${req.query.source_latitude}', '${req.query.source_longitude}', flof_users.latitude, flof_users.longitude) AS distance`,column)
                .innerJoin(`${tableConstants.C2C_USERS} as users`, "ds.driver_id", "users.id")
                .innerJoin(`${tableConstants.C2C_CATEGORIES} as categories`, "categories.id", "ds.category_id")
                .innerJoin(`${tableConstants.C2C_USER_VEHICLES} as uv`, "uv.user_id", "users.id")
                .innerJoin(`${tableConstants.C2C_DRIVER_PRICE_SETTING} as dps`, "dps.driver_id", "users.id")
                .where(query)
                .groupBy('users.id')

            let resultData = res.then(async (res) => {

                res.map(async (result) => {
                    resultData.amount = await this.driverCalculation(result.id, req)
                    console.log('amountNew', resultData.amount)

                })

                return resultData;
            });


        } catch (error) {
            return error;
        }

    }

    async driverCalculation(id, req) {
        let totalAmount = "";
        var Arrivalmiles;
        let sourceToDrivermiles = 15; /** Total miles of source to driver location */
        let totalmilleageAmountData = 20; /** Total miles */
        let totalStopaageCount = 2; /** Total count of stop  */


        /** Amount related variables */
        let arrivalMilesAmount = 0;
        let totalmilleageAmount = 0;
        let totalStoppageAmount = 0;
        let getSourceStairsAmount = 0;
        let getDestibationStairsAmount = 0;
        let packingAmount = 0;
        let getDriverHelpAmount = 0;


        let beforeMilesData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": 1, 'price_type': 'miles_before_running_mileage', 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        /** Get Arrival miles after remove free miles */
        if (beforeMilesData != undefined && beforeMilesData != "") {
            Arrivalmiles = sourceToDrivermiles - beforeMilesData.price_value;

        }


        /** Get amount of arrival miles */
        let arrivalMilesAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": 1, 'price_type': 'arrvival_running_milleage', 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        if (arrivalMilesAmountData != undefined && arrivalMilesAmountData != "") {
            arrivalMilesAmount = Arrivalmiles * arrivalMilesAmountData.price_value;

        }

        /** Get Amount of per milleage */
        let getMilesAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": 1, 'price_type': 'milleage', 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        if (getMilesAmountData != undefined && getMilesAmountData != "") {
            totalmilleageAmount = totalmilleageAmountData * getMilesAmountData.price_value;

        }


        /** Get Amount of stoppage */
        let getStoppageAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": 1, 'price_type': 'stoppage', 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        if (getStoppageAmountData != undefined && getStoppageAmountData != "") {

            totalStoppageAmount = totalStopaageCount * getStoppageAmountData.price_value;

        }

        /**  Driver helping data */
        var getDriverData = await this.fetchFirstObj({ 'id': 8, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.HEPLERS }, tableConstants.C2C_MASTER_DATA);


        /** Get Amount of stairs for source floors */
        if (getDriverData != undefined && getDriverData != "" && getDriverData.value_name == "Driver+1") {

            var helpertype = "driver_helper";

        } else if (getDriverData != undefined && getDriverData != "" && getDriverData.value_name == "Driver+2") {
            helpertype = "driver_2_helper";


        } else if (getDriverData != undefined && getDriverData != "" && getDriverData.value_name == "No Helper") {
            helpertype = "no_help_required"

        } else {
            helpertype = "driver_assistance";
        }

        let getDriverAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": 1, 'price_type': helpertype, 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        if (getDriverAmountData != undefined && getDriverAmountData != "") {

            getDriverHelpAmount = getDriverAmountData.price_value;

        }
        if (req.query.is_source_lift == 'false') {

            /** Check source floor id exists or not  */
            var getSourceFloorId = await this.fetchFirstObj({ 'id': 10, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.FLOORS }, tableConstants.C2C_MASTER_DATA);

            /** Get Amount of stairs for source floors */
            if (getSourceFloorId != undefined && getSourceFloorId != "") {

                let getSourceStairsAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": 1, 'price_type': 'stair_charge', 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

                if (getSourceStairsAmountData != undefined && getSourceStairsAmountData != "") {

                    getSourceStairsAmount = getSourceFloorId.value_name * getSourceStairsAmountData.price_value;


                }
            } else {
                return false
            }
        }
        if (req.query.is_destination_lift == 'false') {

            /** Get destination floors id  */
            var getDestinationFloorId = await this.fetchFirstObj({ 'id': 9, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.FLOORS }, tableConstants.C2C_MASTER_DATA);

            /** Get Amount of stairs for source floors */
            if (getDestinationFloorId != undefined && getDestinationFloorId != "") {

                let getDestinationStairsAmountData = await this.fetchObjWithSingleRecord({ "vehicle_type_id": 1, 'price_type': 'stair_charge', 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);


                if (getDestinationStairsAmountData != undefined && getDestinationStairsAmountData != "") {

                    getDestibationStairsAmount = getDestinationFloorId.value_name * getDestinationStairsAmountData.price_value;


                }
            } else {
                return false
            }
        }

        /** Get packing amount  */
        if (req.query.is_packing == 'true') {
            let getPackingAmount = await this.fetchObjWithSingleRecord({ "vehicle_type_id": 1, 'price_type': 'packing_price', 'driver_id': id }, ["price_value"], tableConstants.C2C_DRIVER_PRICE_SETTING);

            if (getPackingAmount != undefined && getPackingAmount != "") {

                packingAmount = getPackingAmount.price_value;


            }
        }

        totalAmount = arrivalMilesAmount + totalmilleageAmount + totalStoppageAmount + getDriverHelpAmount + getSourceStairsAmount + getDestibationStairsAmount + packingAmount;

        return totalAmount;

    }


}

module.exports = jobApiModel;