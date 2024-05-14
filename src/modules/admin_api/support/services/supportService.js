import { StatusCodes } from "http-status-codes";

//support service
class supportService {

    constructor({ supportModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.supportModel = supportModel;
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

    async categoryName(){

    }
    
    async supportList(req) {
        try {
            const listType = req.query.list_type,
                where = { 'c2c_supports.user_role': (listType == "customer") ? this.commonConstants.USER_TYPE.CUSTOMER : this.commonConstants.USER_TYPE.DRIVER },
                fetchSupport = await this.supportModel.fetchSupportList(where, this.tableConstants.C2C_SUPPORTS);
            let tempStr = '', newArr = [];
            
            return await new Promise(async(res, rej) => {
                let query = {};
                console.log("fetchSupport- ", fetchSupport);
                for (let index = 0; index < fetchSupport.length; index++) {
                    let element = fetchSupport[index];
                    
                    query.id = element.support_category_id;
                    
                    console.log("query", query);
                    const fetchCategory = await this.supportModel.fetchObjWithSelectedFields(query, ['name', 'parent_id'], this.tableConstants.C2C_SUPPORT_CATEGORIES);
                    console.log("fetchCategory", fetchCategory);
                    console.log("element", element);
                    
                    if (fetchCategory.length > 0) {
                        tempStr = '';
                        tempStr = tempStr == "" ? fetchCategory[0].name : tempStr + '>' + fetchCategory[0].name;
                        newArr.push({
                            id: await this.commonHelpers.encrypt(element.id),
                            user_id: await this.commonHelpers.encrypt(element.user_id),
                            support_category_id: await this.commonHelpers.encrypt(element.support_category_id),
                            title: element.title,
                            description: element.description,
                            email: element.email,
                            first_name: element.first_name,
                            last_name: element.last_name,
                            profile_image: element.profile_image,
                            category: tempStr
                        });
                   
                        let parentId = fetchCategory[0].parent_id;
                        query.id = parentId;
                        async function recursiveFun(parentid, supportModal, tableConstants, commonHelpers) {
                            console.log("recursiveFun parentid- ", parentid);
                            if (parentid == 0) {
                                return false;
                            }else {
                                const fetchCategoryAgain = await supportModal.fetchObjWithSelectedFields(query, ['name', 'parent_id'], tableConstants.C2C_SUPPORT_CATEGORIES);
                                console.log("fetchCategoryAgain", fetchCategoryAgain);
                                if (fetchCategoryAgain.length > 0) {
                                    tempStr = tempStr == "" ? fetchCategoryAgain[0].name : tempStr + '>' + fetchCategoryAgain[0].name;
                                    const encreptedId = await commonHelpers.encrypt(element.id);
                                    if (newArr[index].id != encreptedId) {
                                        newArr.push({
                                            id: encreptedId,
                                            user_id: await commonHelpers.encrypt(element.user_id),
                                            support_category_id: await commonHelpers.encrypt(element.support_category_id),
                                            title: element.title,
                                            description: element.description,
                                            email: element.email,
                                            first_name: element.first_name,
                                            last_name: element.last_name,
                                            profile_image: element.profile_image,
                                            category: tempStr
                                        });
                                    }else {
                                        newArr[index].category = tempStr;
                                    }
                                   
                                    let newParentId = fetchCategoryAgain[0].parent_id;
                                    query.id = newParentId;
                                    recursiveFun(newParentId, supportModal, tableConstants, commonHelpers);
                                }
                            }
                        }
                        const checkData = await recursiveFun(parentId, this.supportModel, this.tableConstants, this.commonHelpers);
                        if (!checkData && fetchSupport.length == newArr.length) {
                            break;
                        }
                    }
                }
                setTimeout(() => {
                    res(true);
                },1000);
            }).then(async(values) => {
                console.log("values- ", values);
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { supportList: newArr });
            }).catch((err) => {
                console.log("enter in err- ", err);
                rej(true);
            });
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async deleteSupportData(req) {
        try {
            // Decrypt the id from the request parameters
            const support_id = this.commonHelpers.decrypt(req.query.support_id);

            // Define conditions for fetching support data details
            const where = { 'id': support_id };

            // Fetch support details from the database
            const supportData = await this.supportModel.fetchObjWithSingleRecord(where, ["id"], this.tableConstants.C2C_SUPPORTS);

            if (!supportData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_SUPPORT_ID')
            }

            await this.supportModel.deleteObj(where, this.tableConstants.C2C_SUPPORTS);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }
}

module.exports = supportService;