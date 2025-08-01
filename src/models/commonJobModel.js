import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';
import { StatusCodes } from "http-status-codes";

class jobModel extends BaseModel {

    constructor({ db, logger, commonConstants, commonHelpers, DateTimeUtil }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil
    }

    /** 
        Function to fetch driver list
        @query  Where condition
    */

    async getDriverList(requestData, id, for_admin = 0) {

        var currentDate = new Date(requestData.availability_date);
        const date = new Date()
        /** Create an array to store the names of the days */
        var daysOfWeek = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];


        /** Get the current day of the week (0 = Sunday, 1 = Monday, ..., 6 = Saturday) */

        var currentDayIndex = currentDate.getDay();

        /** Get the name of the day using the current day index */
        var currentDayName = daysOfWeek[currentDayIndex];

        let vehicle_type_id = await this.commonHelpers.decrypt(requestData.vehicle_type_id);
        let categories_type_id = await this.commonHelpers.decrypt(requestData.category_type_id);

        let query = { "users.is_active": this.commonConstants.STATUS.YES, "users.is_deleted": this.commonConstants.STATUS.NO, "categories.id": categories_type_id, "dps.vehicle_type_id": vehicle_type_id, "ds.status": this.commonConstants.DRIVER_SERVICE_STATUS.APPROVED, "uv.status": this.commonConstants.DRIVER_SERVICE_STATUS.APPROVED };

        try {

            const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
            const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;

            var deleteStatus = this.commonConstants.STATUS.DELETED;
            var source_latitude = requestData.source_latitude;
            var source_longitude = requestData.source_longitude;

            const distanceColumn = source_latitude && source_longitude ?
                `HaversineDistance('${source_latitude}', '${source_longitude}', latitude, longitude) AS distance` :
                'NULL AS distance';

            const rating = `CalculateUserRating(ds.driver_id) AS rating`

            const column = `(CASE WHEN(image != "" ) THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/',image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg'
                END ) AS image,driver_avail.time_slots,users.email,users.id,users.first_name,users.last_name,users.radius,users.dial_code,users.phone_number,vi.vehicle_name, ${distanceColumn}, ${rating}, 
                (
                    CASE
                        WHEN COUNT(DISTINCT user_doc.status) = 1 AND MAX(user_doc.status) = 'approved' THEN 'approved'
                        WHEN 'rejected' IN (SELECT DISTINCT status FROM ${tableConstants.C2C_USER_DOCUMENTS} WHERE user_id = users.id) THEN 'rejected'
                        ELSE 'pending' 
                    END
                ) AS user_doc_status`;

            const prepareQuery = this.db(`${tableConstants.C2C_DRIVER_SERVICES} as ds`)

            prepareQuery.select(this.db.raw(column))

            prepareQuery.innerJoin(`${tableConstants.C2C_USERS} as users`, "ds.driver_id", "users.id")

            prepareQuery.innerJoin(`${tableConstants.C2C_CATEGORIES} as categories`, "categories.id", "ds.category_id")

            prepareQuery.innerJoin(`${tableConstants.C2C_USER_VEHICLES} as uv`, "uv.user_id", "users.id")

            prepareQuery.innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as vi`, "vi.id", "uv.vehicle_type_id")

            prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_PRICE_SETTING} as dps`, "dps.driver_id", "users.id")

            prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_AVAILABILITY} as driver_avail`, "driver_avail.driver_id", "users.id");

            prepareQuery.innerJoin(`${tableConstants.C2C_USER_DOCUMENTS} as user_doc`, `user_doc.user_id`, `users.id`)

            prepareQuery.innerJoin(
                this.db.select('uv.user_id', this.db.raw('MIN(vi.size) as min_size'))
                    .where('vi.size', '>=', requestData.size)
                    .from(`${tableConstants.C2C_USER_VEHICLES} as uv`)
                    .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as vi`, 'vi.id', 'uv.vehicle_type_id')
                    .groupBy('uv.user_id')
                    .as('min_vi'),
                function () {
                    this.on('uv.user_id', '=', 'min_vi.user_id')
                        .andOn('vi.size', '=', 'min_vi.min_size')
                        .andOn('uv.is_deleted', '!=', deleteStatus);
                }
            )

            if (requestData.is_packing == true) {
                prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_SERVICES} as ds1`, function () {
                    this.on('ds1.driver_id', 'users.id')
                })
                query = { ...query, "ds1.service_type": 'packing', "ds1.service_enable": '1' }
            }

            if (requestData.helper_value_code == 'no_help_required') {
                prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_SERVICES} as ds2`, function () {
                    this.on('ds2.driver_id', 'users.id')
                })
                query = { ...query, "ds2.service_type": 'no_help_required', "ds2.service_enable": '1' }
            }

            if (requestData.helper_value_code == 'driver_helper') {
                prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_SERVICES} as ds3`, function () {
                    this.on('ds3.driver_id', 'users.id')
                })
                query = { ...query, "ds3.service_type": 'driver_helper', "ds3.service_enable": '1' }
            }

            if (requestData.helper_value_code == 'driver_assistance') {
                prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_SERVICES} as ds4`, function () {
                    this.on('ds4.driver_id', 'users.id')
                })
                query = { ...query, "ds4.service_type": 'driver_assistance', "ds4.service_enable": '1' }
            }

            if (requestData.helper_value_code == 'driver_2_helper') {
                prepareQuery.innerJoin(`${tableConstants.C2C_DRIVER_SERVICES} as ds5`, function () {
                    this.on('ds5.driver_id', 'users.id')
                })
                query = { ...query, "ds5.service_type": 'driver_2_helper', "ds5.service_enable": '1' }
            }

            prepareQuery.where(query)
            prepareQuery.andWhere({ "days": currentDayName })
            prepareQuery.andWhere({ "is_payout_enable": this.commonConstants.PAYOUT_ENABLE.TRUE })

            if (for_admin === 1) {
                prepareQuery.select(this.db.raw('CASE WHEN job_assign.driver_id = users.id THEN 1 ELSE 0 END AS assigned_driver'))
                prepareQuery
                    .leftJoin(`${tableConstants.C2C_JOB_ASSIGNMENTS} AS job_assign`, function () {
                        this.on('job_assign.driver_id', '=', 'users.id')
                            .andOn('job_assign.job_id', '=', requestData.id);
                    });

            }

            prepareQuery.andWhere(function () {
                this.where(function () {
                    this.whereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[0].start_time')) <= '${requestData.availability_time}'`)
                        .andWhereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[0].end_time')) >= '${requestData.availability_time}'`);
                }).orWhere(function () {
                    this.whereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[1].start_time')) <= '${requestData.availability_time}'`)
                        .andWhereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[1].end_time')) >= '${requestData.availability_time}'`);
                });
            })

            prepareQuery.groupBy('users.id')
            prepareQuery.havingRaw('distance <= radius');
            prepareQuery.havingRaw(`user_doc_status = '${this.commonConstants.DOCUMENTS.STATUS.APPROVED}'`);

            if (id == undefined || id == "") {
                let resultData = await prepareQuery.then(async (res) => {

                    if (res != undefined) {
                        for (let index = 0; index < res.length; index++) {

                            if (res[index].email != undefined && res[index].email != "") {
                                const emailIndex = res[index].email.indexOf('@');
                                if (emailIndex !== -1) {
                                    const beforeText = res[index].email.slice(0, emailIndex); // Text before '@'
                                    const visibleText = beforeText.slice(0, 2); // First 2 characters
                                    const replacText = 'X'.repeat(beforeText.length - 2); // Replace the rest with 'X'

                                    const domainPart = res[index].email.slice(emailIndex + 1); // Text after '@'
                                    const lastDotIndex = domainPart.lastIndexOf('.'); // Find the last '.' in the domain

                                    if (lastDotIndex !== -1) {
                                        const hiddenDomain = 'X'.repeat(lastDotIndex); // Replace the domain with 'X'
                                        const visibleDomainEnd = domainPart.slice(lastDotIndex); // Retain the last part (e.g., .in)
                                        res[index].email = `${visibleText}${replacText}@${hiddenDomain}${visibleDomainEnd}`;
                                    } else {
                                        res[index].email = `${visibleText}${replacText}@XXXXXXXX`; // Fallback if no '.' in the domain
                                    }
                                } else {
                                    res[index].email = res[index].email; // Return the original email if '@' is not found
                                }
                            }

                            //manage phone number like that xxxxxxx2134
                            if (res[index].phone_number != undefined && res[index].phone_number != "") {
                                const visibleDigits = 4;
                                const lastFourDigits = res[index].phone_number.slice(-visibleDigits);
                                const obfuscatedPart = 'x'.repeat(res[index].phone_number.length - visibleDigits);
                                res[index].phone_number = obfuscatedPart + lastFourDigits;
                            }

                            //Calculate extra hour price
                            const hour = Number(requestData.estimated_time) / Number(this.commonConstants.PER_HOUR_VALUE)

                            res[index].amount = await this.driverCalculation(res[index], requestData);
                            var adminCommissionData = await this.fetchObjWithSingleRecord({ 'option_name': 'commission', 'option_type': 'commission', }, ['option_value'], tableConstants.C2C_OPTIONS);

                            if ((requestData.custom_job == 'true' || requestData.custom_job === true) && requestData.amount) {

                                res[index].amount = requestData.amount;
                            }
                            else if (requestData.id && for_admin === 1) {
                                requestData.payment_summary = JSON.parse(requestData.payment_summary)
                                res[index].amount = requestData.payment_summary[0].admin_amount ? requestData.payment_summary[0].admin_amount : requestData.payment_summary[0].amount;
                                requestData.payment_summary = JSON.stringify(requestData.payment_summary)

                            }

                            var admin_commission_amount;
                            if (requestData.custom_job == 'true' || requestData.custom_job === true && requestData.commission) {
                                admin_commission_amount = -parseFloat((res[index].amount * requestData.commission) / 100).toFixed(2);
                            }
                            else if ((requestData.id && for_admin === 1) || for_admin === 3) {
                                admin_commission_amount = 0;
                            }
                            else {
                                admin_commission_amount = parseFloat((res[index].amount * adminCommissionData.option_value) / 100).toFixed(2);
                            }

                            res[index].amount = (Number(res[index].amount) + Number(admin_commission_amount)).toFixed(2);
                            res[index].discount = 0.0;
                            res[index].coupon_code = "";
                            res[index].coupon_code_value = "";

                            if (requestData.coupon_code) {
                                const checkCouponCode = await this.fetchFirstObj({ "coupon_code": requestData.coupon_code, 'is_active': this.commonConstants.STATUS.ACTIVE }, tableConstants.C2C_COUPONS),
                                    currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD");
                                if (checkCouponCode && (currentDate < await this.DateTimeUtil.changeFormat(checkCouponCode.expire_date, "YYYY-MM-DD"))) {
                                    if (checkCouponCode.type == this.commonConstants.COUPON_TYPE_FLAT) {
                                        res[index].discount = parseFloat(checkCouponCode.value)
                                        res[index].coupon_code = checkCouponCode.coupon_code
                                        res[index].coupon_code_value = checkCouponCode.value
                                    } else {
                                        res[index].discount = parseFloat((res[index].amount * checkCouponCode.value) / 100)
                                        res[index].coupon_code = checkCouponCode.coupon_code
                                        res[index].coupon_code_value = checkCouponCode.value
                                    }
                                }
                            }
                            res[index].total_amount = parseFloat(res[index].amount - res[index].discount);
                            res[index].extra_per_hours_price = Number(res[index].amount / hour).toFixed(2);
                            res[index].currency_code = this.commonConstants.CURRENCY.CODE;
                            res[index].currency_symbol = this.commonConstants.CURRENCY.SYMBOL;
                            res[index].rating = JSON.parse(res[index].rating)
                            let jobs_booked = await this.getCount(tableConstants.C2C_JOBS, { 'driver_id': res[index].id, 'job_status': this.commonConstants.JOB.JOB_STATUS.COMPLETE })
                            res[index].jobs_booked = jobs_booked;
                            res[index].id = await this.commonHelpers.encrypt(res[index].id);
                            delete res[index].radius;
                            delete res[index].distance;
                            delete res[index].time_slots;

                            // if (res[index].total_amount < 0) {
                            //     delete res[index];
                            // }

                        }

                        res.sort((a, b) => a.total_amount - b.total_amount);
                        const finalRes = res.filter(a => a.total_amount > 0);
                        return await finalRes;
                    } else {
                        return resultData;
                    }
                });

                return resultData;
            } else {
                prepareQuery.andWhere({ "users.id": await this.commonHelpers.decrypt(id) })
                prepareQuery.first()
                let resultData = prepareQuery.then(async (row) => {

                    if (row != undefined) {

                        //Manage email visible like that xxx@mailinator.com
                        if (row.email != undefined && row.email != "") {
                            const emailIndex = row.email.indexOf('@');
                            if (emailIndex !== -1) {
                                const beforeText = row.email.slice(0, emailIndex);
                                const visibleText = beforeText.slice(0, 2);
                                const replacText = 'X'.repeat(beforeText.length - 2);
                                const domainPart = row.email.slice(emailIndex);
                                row.email = visibleText + replacText + domainPart;
                            } else {
                                row.email = row.email; // Return the original email if '@' is not found
                            }
                        }

                        //manage phone number like that xxxxxxx2134
                        if (row.phone_number != undefined && row.phone_number != "") {
                            const visibleDigits = 4;
                            const lastFourDigits = row.phone_number.slice(-visibleDigits);
                            const obfuscatedPart = 'x'.repeat(row.phone_number.length - visibleDigits);
                            row.phone_number = obfuscatedPart + lastFourDigits;
                        }

                        //Calculate extra hour price
                        const hour = Number(requestData.estimated_time) / Number(this.commonConstants.PER_HOUR_VALUE)

                        row.amount = await this.driverCalculation(row, requestData);

                        var adminCommissionData = await this.fetchObjWithSingleRecord({ 'option_name': 'commission', 'option_type': 'commission', }, ['option_value'], tableConstants.C2C_OPTIONS);

                        // var admin_commission_amount = parseFloat((row.amount * adminCommissionData.option_value) / 100).toFixed(2);

                        // row.amount = Number(row.amount) + Number(admin_commission_amount);

                        if (requestData.custom_job == 'true' || requestData.custom_job === true && requestData.amount) {
                            row.amount = requestData.amount;
                        }
                        else if (requestData.id && for_admin === 1) {
                            requestData.payment_summary = JSON.parse(requestData.payment_summary)
                            row.amount = requestData.payment_summary[0].admin_amount ? requestData.payment_summary[0].admin_amount : requestData.payment_summary[0].amount;
                            requestData.payment_summary = JSON.stringify(requestData.payment_summary)
                        }

                        var admin_commission_amount;
                        if (requestData.custom_job == 'true' || requestData.custom_job === true && requestData.commission) {
                            admin_commission_amount = -parseFloat((row.amount * requestData.commission) / 100).toFixed(2);
                        } else if ((requestData.id && for_admin === 1) || for_admin === 3) {
                            admin_commission_amount = 0;
                        }
                        else {
                            admin_commission_amount = parseFloat((row.amount * adminCommissionData.option_value) / 100).toFixed(2);
                        }

                        row.amount = (Number(row.amount) + Number(admin_commission_amount)).toFixed(2);
                        row.discount = 0.0;
                        row.coupon_code = "";
                        row.coupon_code_value = "";
                        if (requestData.coupon_code) {
                            const checkCouponCode = await this.fetchFirstObj({ "coupon_code": requestData.coupon_code, 'is_active': this.commonConstants.STATUS.ACTIVE }, tableConstants.C2C_COUPONS),
                                currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD");
                            if (checkCouponCode && (currentDate < await this.DateTimeUtil.changeFormat(checkCouponCode.expire_date, "YYYY-MM-DD"))) {
                                if (checkCouponCode.type == this.commonConstants.COUPON_TYPE_FLAT) {
                                    row.discount = parseFloat(checkCouponCode.value)
                                    row.coupon_code = checkCouponCode.coupon_code
                                    row.coupon_code_value = checkCouponCode.value
                                } else {
                                    row.discount = parseFloat((row.amount * checkCouponCode.value) / 100);
                                    row.coupon_code = checkCouponCode.coupon_code
                                    row.coupon_code_value = checkCouponCode.value
                                }
                            }
                        }

                        row.total_amount = parseFloat(row.amount - row.discount);
                        row.extra_per_hours_price = Number(row.amount / hour).toFixed(2);
                        row.currency_code = this.commonConstants.CURRENCY.CODE;
                        row.currency_symbol = this.commonConstants.CURRENCY.SYMBOL;
                        row.rating = JSON.parse(row.rating)

                        let page_no = requestData.page_no;
                        if (page_no <= 0 || page_no == undefined) {
                            page_no = 1;
                        }

                        let limit = 5,
                            offset = (page_no - 1) * limit;

                        let reviewData = await this.driverReviews(row.id, limit, offset);
                        row.reviews = reviewData.reviews
                        let jobs_booked = await this.getCount(tableConstants.C2C_JOBS, { 'driver_id': await this.commonHelpers.decrypt(id), 'job_status': this.commonConstants.JOB.JOB_STATUS.COMPLETE })
                        row.jobs_booked = jobs_booked;
                        const totalData = offset + limit;

                        let loadMore = false;
                        if (totalData < reviewData.review_count) {
                            loadMore = true;
                        }
                        row.loadMore = loadMore;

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
            console.log(error);
            // this.logger(error);
            return error;
        }

    }

    //Get review data
    async driverReviews(id, limit, offset) {
        try {

            const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
            let count;

            // Define the columns to be selected
            const column = [
                "review",
                "rating",
                "rating.created_at",
                "first_name",
                "last_name",
                "email",
                this.db.raw(`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', image), image) AS profile_image`)
            ];

            const res = this.db(`${tableConstants.C2C_REVIEWS_RATINGS} as rating`)
                .select(column)
                .innerJoin(`${tableConstants.C2C_USERS} as u`, "u.id", "rating.customer_id")
                .where({ "driver_id": id })
                .offset(offset)
                .limit(limit)
                .orderBy("rating.created_at", "DESC");

            const response = res.then(async (result) => {
                const where = { "driver_id": id }
                count = await this.getCount(tableConstants.C2C_REVIEWS_RATINGS, where);
                return { reviews: result, review_count: count };
            })

            return response;

        } catch (error) {
            return error;
        }
    }


    async driverCalculation(result, requestData) {
        //Assing values
        const vehicle_type_id = await this.commonHelpers.decrypt(requestData.vehicle_type_id),
            helper_id = await this.commonHelpers.decrypt(requestData.helper_id),
            id = result.id,
            sourceToDrivermiles = result.distance.toFixed(),
            totalmilleageData = requestData.total_distance, /** Total distance */
            // arrivalDistance = requestData.arrival_distance, /** arival distance */
            totalStopaageCount = requestData.add_stop != undefined && requestData.add_stop != "" ? JSON.parse(requestData.add_stop).length : 0, /** Total count of stop  */
            totalEstimatedTime = Number(requestData.estimated_time), /** Total estimated time in minutes */
            totalItemCount = requestData.category_json != undefined && requestData.category_json != "" ? JSON.parse(requestData.category_json).length : 0; /** Total count of stop  */

        if (requestData.source_floor_id) {
            var source_floor_id = await this.commonHelpers.decrypt(requestData.source_floor_id)
        }
        if (requestData.destination_floor_id) {
            var destination_floor_id = await this.commonHelpers.decrypt(requestData.destination_floor_id)
        }

        //Get price data
        let priceData = await this.fetchObjWithSelectedFields({ 'vehicle_type_id': vehicle_type_id, 'driver_id': id }, ["price_value", "price_type", "driver_id"], tableConstants.C2C_DRIVER_PRICE_SETTING);

        /** Amount related variables */
        let arrivalMilesAmount = 0,
            totalmilleageAmount = 0,
            totalStoppageAmount = 0,
            totalStairsAmount = 0,
            packingAmount = 0,
            getDriverHelpAmount = 0,
            totalOutOfHoursAmount = 0,
            helperCount = 0,
            totalFloor = 0,
            sourceFloorValue = 0,
            destinationFloorValue = 0,
            totalAmount = 0,
            Arrivalmiles = 0


        /** Get Arrival miles after remove free miles */
        if (priceData != undefined && priceData != "") {

            // Create variables to store data based on price_type
            let miles_before_running_mileage,
                arrvival_running_milleage,
                milleage,
                out_of_hours_charge,
                stoppage,
                stair_charge,
                packing_price


            // Iterate over the priceData array
            priceData.forEach(row => {
                // Assign the price_value to the corresponding variable based on price_type
                switch (row.price_type) {
                    case this.commonConstants.PRICE_TYPE.MILES_BEFORE_RUNNING_MILEAGE:
                        miles_before_running_mileage = row.price_value;
                        break;
                    case this.commonConstants.PRICE_TYPE.ARRVIVAL_RUNNING_MILLEAGE:
                        arrvival_running_milleage = row.price_value;
                        break;
                    case this.commonConstants.PRICE_TYPE.MILLEAGE:
                        milleage = row.price_value;
                        break;
                    case this.commonConstants.PRICE_TYPE.Out_Of_HOURS:
                        out_of_hours_charge = row.price_value;
                        break;
                    case this.commonConstants.PRICE_TYPE.STOPPAGE:
                        stoppage = row.price_value;
                        break;
                    case this.commonConstants.PRICE_TYPE.STAIR_CHARGE:
                        stair_charge = row.price_value;
                        break;
                    case this.commonConstants.PRICE_TYPE.PACKING_PRICE:
                        packing_price = row.price_value;
                        break;
                    default:
                        // Handle unknown price_type
                        break;
                }
            });

            if (sourceToDrivermiles > miles_before_running_mileage) {
                //Get the arrival distance 
                Arrivalmiles = Number(sourceToDrivermiles).toFixed(2) - miles_before_running_mileage.toFixed(2);

                /** Get amount of arrival miles */
                arrivalMilesAmount = Arrivalmiles.toFixed(2) * arrvival_running_milleage.toFixed(2);
            }


            /** Get Amount of per milleage */
            totalmilleageAmount = Number(totalmilleageData).toFixed(2) * milleage.toFixed(2);

            /** Get Amount of stoppage */
            totalStoppageAmount = totalStopaageCount * stoppage.toFixed(2);

            // Parse the time_slots JSON string to JavaScript array
            let timeSlots = JSON.parse(result.time_slots);

            /** Check if any time slot satisfies the condition */
            // let hasMatchingSlot = timeSlots.some(slot => {
            //     return slot.start_time > '19:00:00' || slot.end_time < '07:00:00';
            // });

            /** Check if all time slot satisfies the condition */
            // let hasMatchingSlot = timeSlots.every(slot => {
            //     return slot.start_time >= '19:00:00' || slot.end_time <= '07:00:00';
            // });

            /** Out of hours charge 07:00 AM to after 19:00 PM */
            // if ((requestData.availability_time >= '19:00:00' || requestData.availability_time <= '07:00:00') && hasMatchingSlot) {
            //     totalOutOfHoursAmount = out_of_hours_charge.toFixed(2);
            // }
            if (requestData.availability_time >= '19:00:00' || requestData.availability_time <= '07:00:00') {
                totalOutOfHoursAmount = out_of_hours_charge.toFixed(2);
            }

            /** Get helper data */
            const helperData = await this.fetchFirstObj({ 'id': helper_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.HEPLERS }, tableConstants.C2C_MASTER_DATA);

            /**  Find the helper type */
            const helperType = priceData.find(obj => obj.price_type === helperData.value_code);

            /** Get the price_value if the driver_helper object exists */
            const driverHelperPrice = helperType ? helperType.price_value : 0;

            /**  Find the helper count */
            if (helperType.price_type == this.commonConstants.DRIVER_TYPE.DRIVER_HELPER) {
                helperCount = this.commonConstants.HELPER_TYPE.DRIVER_HELPER_COUNT;
            } else if (helperType.price_type == this.commonConstants.DRIVER_TYPE.DRIVER_2_HELPER) {
                helperCount = this.commonConstants.HELPER_TYPE.DRIVER_2_HELPER_COUNT;
            } else if (helperType.price_type == this.commonConstants.DRIVER_TYPE.NO_HELP_REQUIRED) {
                helperCount = this.commonConstants.HELPER_TYPE.NO_HELP_REQUIRED_COUNT;
            } else {
                helperCount = this.commonConstants.HELPER_TYPE.DRIVER_ASSISTANCE_COUNT;
            }

            /** Get Amount according to total time */
            const helperAmount = totalEstimatedTime * driverHelperPrice;
            const perHourValue = this.commonConstants.PER_HOUR_VALUE;

            /** Get Amount according to per hour */
            const perHourAmount = helperAmount.toFixed(2) / perHourValue.toFixed(2);

            /** Get final amount of helper */
            getDriverHelpAmount = perHourAmount.toFixed(2);

            if (requestData.source_floor_id) {
                /** Get stair amount */
                if (!JSON.parse(requestData.is_source_lift)) {

                    /** Check source floor id exists or not  */
                    var getSourceFloorData = await this.fetchFirstObj({ 'id': source_floor_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.FLOORS }, tableConstants.C2C_MASTER_DATA);

                    if (!getSourceFloorData) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOURCE_FLOOR_ID_NOT_FOUND')
                    }
                    sourceFloorValue = Number(getSourceFloorData.value_code);
                }
            }

            if (requestData.destination_floor_id) {
                /** If lift is not available */
                if (!JSON.parse(requestData.is_destination_lift)) {

                    /** Get destination floors id  */
                    var getDestinationFloorData = await this.fetchFirstObj({ 'id': destination_floor_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.FLOORS }, tableConstants.C2C_MASTER_DATA);

                    if (!getDestinationFloorData) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DESTINATION_FLOOR_ID_NOT_FOUND')
                    }
                    destinationFloorValue = Number(getDestinationFloorData.value_code);
                }
            }

            /** Get total floors */
            totalFloor = sourceFloorValue + destinationFloorValue;

            /** Get total floors amount*/
            const totalFloorAmount = totalFloor * stair_charge;

            /** Get total floors amount according to per pserson*/
            totalStairsAmount = totalFloorAmount * helperCount

            /** Get packing amount  */
            if (JSON.parse(requestData.is_packing)) {
                // packingAmount = totalItemCount * packing_price;
                packingAmount = packing_price;
            }

            totalAmount = Number(arrivalMilesAmount) + Number(totalmilleageAmount) + Number(totalOutOfHoursAmount) + Number(totalStoppageAmount) + Number(getDriverHelpAmount) + Number(totalStairsAmount) + Number(packingAmount);

        }

        return (Number(totalAmount.toFixed(2)));

    }

    //Get distance
    async getDistance(source_latitude, source_longitude, driver_id) {

        try {
            // Define the columns to be selected
            const column = [
                "latitude",
                "longitude",
                this.db.raw(`HaversineDistance('${source_latitude}', '${source_longitude}', users.latitude, users.longitude) AS distance`)
            ];

            const res = this.db(`${tableConstants.C2C_USERS} as users`)
                .select(column)
                .where({ "id": driver_id })

            return res;

        } catch (error) {
            return error;
        }

    }

    //Get user job data
    async getUserJobData(userId, couponCode) {
        try {
            const complete = this.commonConstants.JOB.JOB_STATUS.COMPLETE,
                pending = this.commonConstants.JOB.JOB_STATUS.PENDING,
                inprogress = this.commonConstants.JOB.JOB_STATUS.INPROGRESS
            // Define the columns to be selected
            const column = [
                this.db.raw(`REPLACE(JSON_EXTRACT(payment_summary, '$[0].coupon_code'), '"', '') AS coupon_code`)
            ];

            const res = await this.db(`${tableConstants.C2C_JOBS} as job`)
                .select(column)
                .where({ "user_id": userId })
                .andWhere(function () {
                    this.where('job_status', complete)
                        .orWhere('job_status', pending)
                        .orWhere('job_status', inprogress)
                })
                .andWhereRaw(`JSON_EXTRACT(payment_summary, '$[0].coupon_code') = ?`, [couponCode]);

            return res[0] || null;

        } catch (error) {
            return error;
        }

    }

    
    async fetchPendingJobsByDriver(job_id) {

    
        try {
            const complete = this.commonConstants.JOB.JOB_STATUS.COMPLETE;
            const unpaid = this.commonConstants.JOB.PAYMENT_STATUS.PENDING;

            const result = await this.db(`${tableConstants.C2C_JOBS} as job`)
                .select(
                    'job.id as job_id',
                    'job.driver_id',
                    'job.amount',
                    'job.job_status',
                    'job.payment_status',
                    'user.stripe_connected_id',
                    'user.is_payout_enable',
                    'job.source_location',
                    'job.destination_location',
                    'job.destination_location',
                    'job.created_at',
                    this.db.raw("CONCAT(user.first_name, ' ', user.last_name) as driver_name"),

                    
                    
                )
                .innerJoin(`${tableConstants.C2C_USERS} as user`, 'user.id', 'job.driver_id')
                .where('job.id', job_id)
                .andWhere(function () {
                    this.where('job.job_status', complete)
                        .andWhere('job.payment_status', unpaid);
                });
            return result[0];

        } catch (error) {
            console.log('Error' , error);
            this.logger.error(error);
            throw error;
        }
    }



}


export default jobModel;