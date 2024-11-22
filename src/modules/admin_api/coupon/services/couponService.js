import { StatusCodes } from "http-status-codes";

//Coupon service
class couponService {

    constructor({ couponModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.couponModel = couponModel;
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.logger = logger;
        this.Email = Email;
        this.JwtAuthSecurity = JwtAuthSecurity;
        this.FileUpload = FileUpload;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;

    }

    /**
     * 
     * @param {function to add or update coupon} req 
     * @returns 
     */
    async addCoupon(req) {
        try {
            let coupon_desc = req.body.title,
                coupon_code = req.body.coupon_code,
                type = this.commonConstants.COUPON.DISCOUNT_TYPE_PERCENT,
                discount = req.body.value,
                valid_date = req.body.valid_date,
                is_visible = req.body.is_visible,
                coupon_id = await this.commonHelpers.decrypt(req.body.coupon_id),
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                action = req.body.action != undefined ? req.body.action : this.commonConstants.COUPON.ADD_COUPON,
                couponData = {
                    'coupon_code': coupon_code,
                    'coupon_desc': coupon_desc,
                    'type': type,
                    'value': discount,
                    'expire_date': valid_date,
                    'is_visible': is_visible
                },
                checkCouponExists = await this.couponModel.fetchFirstObj({ 'coupon_code': coupon_code }, this.tableConstants.C2C_COUPONS);


            //Update coupon
            if (action == this.commonConstants.COUPON.EDIT_COUPON) {

                if (checkCouponExists && checkCouponExists.id != coupon_id) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "COUPON_ALREADY_EXISTS");
                }

                let couponIdCheck = await this.couponModel.fetchFirstObj({ 'id': coupon_id }, this.tableConstants.C2C_COUPONS);
                
                if (couponIdCheck == undefined) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "COUPON_ID_NOT_FOUND");
                };

                if(couponIdCheck.coupon_category == this.commonConstants.COUPON.CATEGORY.WELCOME) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "WELCOME_COUPON_NOT_EDITABLE");
                }

                couponData.updated_at = currentTime;

                const updateCoupon = await this.couponModel.updateObj(couponData, { 'id': coupon_id }, this.tableConstants.C2C_COUPONS);

                if (updateCoupon) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, "COUPON_UPDATED_SUCCESSFULLY");
                }

            } //Add coupon 
            else {
                if (checkCouponExists) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "COUPON_ALREADY_EXISTS");
                }

                const couponCreate = await this.couponModel.createObj(couponData, this.tableConstants.C2C_COUPONS);

                if (couponCreate) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, "COUPON_ADDED_SUCCESSFULLY");
                }
            }

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    /**
     * 
     * @param {function to delete coupon} req 
     * @returns 
     */
    async deleteCoupon(req) {
        try {

            // Decrypt the master_id from the request parameters
            const coupon_id = await this.commonHelpers.decrypt(req.query.coupon_id),
                couponIdCheck = await this.couponModel.fetchFirstObj({ 'id': coupon_id }, this.tableConstants.C2C_COUPONS);
           
            if (couponIdCheck == undefined) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "COUPON_ID_NOT_FOUND");
            };

            if(couponIdCheck.coupon_category == this.commonConstants.COUPON.CATEGORY.WELCOME) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "WELCOME_COUPON_COULD_NOT_BE_DELETED");
            }

            // Delete data from db
            const deleteCoupon = await this.couponModel.deleteObj({ 'id': coupon_id }, this.tableConstants.C2C_COUPONS);

            if (deleteCoupon) {
                // return success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            }

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /**
     * 
     * @param {function to fetch coupon list} req 
     * @returns 
     */
    async couponList(req) {
        try {
            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.COUPON.COUPON_DATA_LIMIT,
                offset = (page_no - 1) * limit;


            const coupon_id = await this.commonHelpers.decrypt(req.query.coupon_id);

            if (coupon_id && coupon_id != undefined && coupon_id != '') {

                const fetchCoupon = await this.couponModel.fetchFirstObj({ 'id': coupon_id }, this.tableConstants.C2C_COUPONS);

                if (coupon_id && fetchCoupon == undefined) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "COUPON_ID_NOT_FOUND");
                };

                fetchCoupon.id = await this.commonHelpers.encrypt(fetchCoupon.id);
                fetchCoupon.expire_date = this.DateTimeUtil.changeFormat(fetchCoupon.expire_date, "DD-MM-YYYY");

                // retrun response 
                return {
                    status_code: StatusCodes.OK,
                    code: this.commonHelpers.getResponseCode('SUCCESS'),
                    response: fetchCoupon
                };
            } else {
                const [fetchCouponList, getCouponCount] = await Promise.all([
                    this.couponModel.fetchCouponList(this.tableConstants.C2C_COUPONS, limit, offset),
                    this.couponModel.getCouponCount(this.tableConstants.C2C_COUPONS)
                ]);

                for (let index = 0; index < fetchCouponList.length; index++) {
                    const element = fetchCouponList[index];
                    element.id = await this.commonHelpers.encrypt(element.id);
                    element.expire_date = this.DateTimeUtil.changeFormat(element.expire_date, "DD-MM-YYYY");
                    delete element.type;
                }

                const totalData = offset + limit;
                let loadMore = false;

                if (totalData < getCouponCount) {
                    loadMore = true;
                }

                // retrun response 
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { fetchCouponList, loadMore, getCouponCount })

            }

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /**
     * 
     * @param {function to change coupon status} req 
     * @returns 
     */
    async changeCouponStatus(req) {
        try {
            const coupon_id = await this.commonHelpers.decrypt(req.body.coupon_id);
            const fetchCoupon = await this.couponModel.fetchFirstObj({ 'id': coupon_id }, this.tableConstants.C2C_COUPONS),
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            if (fetchCoupon == undefined) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "COUPON_ID_NOT_FOUND");
            } else {
                var couponStatus = fetchCoupon.is_active == this.commonConstants.COUPON.STATUS.ACTIVE ? this.commonConstants.COUPON.STATUS.INACTIVE : this.commonConstants.COUPON.STATUS.ACTIVE,
                    statusUpdate = await this.couponModel.updateObj({ 'is_active': couponStatus, 'updated_at': currentTime }, { 'id': coupon_id }, this.tableConstants.C2C_COUPONS);

                if (statusUpdate) {
                    // retrun response 
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, "COUPON_STATUS_CHANGED");
                }
            }


        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }
}

module.exports = couponService;