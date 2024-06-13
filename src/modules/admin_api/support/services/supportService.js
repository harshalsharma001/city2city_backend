import { StatusCodes } from "http-status-codes";
import { log } from "winston";
import { Console } from "winston/lib/winston/transports";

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

    async categoryName() {

    }

    // async supportList(req) {
    //     try {

    //         let page_no = req.query.page_no;
    //         if (page_no <= 0 || page_no == undefined) {
    //             page_no = 1;
    //         }

    //         let limit = this.commonConstants.ADMIN.LIST_LIMIT,
    //             offset = (page_no - 1) * limit;
    //         let totalData = offset + limit,
    //             loadMore = false;

    //         const listType = req.query.list_type,
    //             where = { 'c2c_supports.user_role': (listType == "customer") ? this.commonConstants.USER_TYPE.CUSTOMER : this.commonConstants.USER_TYPE.DRIVER };
    //             const [fetchSupport, supportListCount] = await Promise.all([  
    //                 this.supportModel.fetchSupportList(where, this.tableConstants.C2C_SUPPORTS, limit, offset),
    //                 this.supportModel.fetchSupportList(where, this.tableConstants.C2C_SUPPORTS, limit, offset, 1)
    //             ]);
    //         let tempStr = '', newArr = [];

    //         return await new Promise(async(res, rej) => {
    //             let query = {};console.log("fetchSupport- ", fetchSupport);
    //             for (let index = 0; index < fetchSupport.length; index++) {
    //                 let element = fetchSupport[index];

    //                 query.id = element.support_category_id;

    //                 const fetchCategory = await this.supportModel.fetchObjWithSelectedFields(query, ['name', 'parent_id'], this.tableConstants.C2C_SUPPORT_CATEGORIES);
    //                 console.log("fetchCategory", fetchCategory);
    //                 // tempStr = '';
    //                 if (fetchCategory.length > 0) {
    //                     tempStr = tempStr == '' ? fetchCategory[0].name : `${tempStr}>${fetchCategory[0].name}`;
    //                     console.log("tempStr- ", tempStr);
    //                     newArr.push({
    //                         id: await this.commonHelpers.encrypt(element.id),
    //                         user_id: await this.commonHelpers.encrypt(element.user_id),
    //                         support_category_id: await this.commonHelpers.encrypt(element.support_category_id),
    //                         title: element.title,
    //                         description: element.description,
    //                         email: element.email,
    //                         first_name: element.first_name,
    //                         last_name: element.last_name,
    //                         profile_image: element.profile_image,
    //                         category: tempStr
    //                     });

    //                     let parentId = fetchCategory[0].parent_id;

    //                     async function recursiveFun(parent_id, supportModal, tableConstants, commonHelpers) {
    //                         return await new Promise(async(resolve, reject) => {
    //                             console.log("parent_id- ", parent_id);
    //                             if (parent_id == 0) {
    //                                 resolve(true);
    //                             }else {
    //                                 query.id = parent_id;
    //                                 console.log("query", query);
    //                                 const fetchCategoryAgain = await supportModal.fetchObjWithSelectedFields(query, ['name', 'parent_id'], tableConstants.C2C_SUPPORT_CATEGORIES);
    //                                 console.log("fetchCategoryAgain", fetchCategoryAgain);
    //                                 if (fetchCategoryAgain.length > 0) {
    //                                     tempStr = `${tempStr}>${fetchCategoryAgain[0].name}`;
    //                                     console.log("tempStr again- ", tempStr);
    //                                     const encreptedId = await commonHelpers.encrypt(element.id);
    //                                     if (newArr[index].id != encreptedId) {
    //                                         newArr.push({
    //                                             id: encreptedId,
    //                                             user_id: await commonHelpers.encrypt(element.user_id),
    //                                             support_category_id: await commonHelpers.encrypt(element.support_category_id),
    //                                             title: element.title,
    //                                             description: element.description,
    //                                             email: element.email,
    //                                             first_name: element.first_name,
    //                                             last_name: element.last_name,
    //                                             profile_image: element.profile_image,
    //                                             category: tempStr
    //                                         });
    //                                     }else {
    //                                         newArr[index].category = tempStr;
    //                                     }

    //                                     let newParentId = fetchCategoryAgain[0].parent_id;
    //                                     console.log("newParentId", newParentId);
    //                                     query.id = newParentId;
    //                                     recursiveFun(newParentId, supportModal, tableConstants, commonHelpers);
    //                                 }else {
    //                                     resolve(true);
    //                                 }
    //                             }
    //                         })
    //                     }
    //                     const checkData = await recursiveFun(parentId, this.supportModel, this.tableConstants, this.commonHelpers);
    //                     // supportListCount = await
    //                     console.log("checkData- ", checkData);
    //                     if (!checkData && fetchSupport.length == newArr.length) {
    //                         break;
    //                     }
    //                 }

    //                 if (totalData < supportListCount) {
    //                     loadMore = true;
    //                 }

    //             }
    //             setTimeout(() => {
    //                 res(true);
    //             },1000);
    //         }).then(async(values) => {
    //             console.log("values", values)
    //              await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { supportList: newArr, loadMore, supportListCount });
    //         }).catch((err) => {
    //             console.log("values", values)

    //             rej(true);
    //         });
    //     } catch (error) {
    //         this.logger.error(error);
    //         return error;
    //     }
    // }
    async supportList(req) {
        try {
            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.ADMIN.LIST_LIMIT,
                offset = (page_no - 1) * limit;
            let totalData = offset + limit,
                loadMore = false;

            const listType = req.query.list_type,
                where = { 'c2c_supports.user_role': (listType == "customer") ? this.commonConstants.USER_TYPE.CUSTOMER : this.commonConstants.USER_TYPE.DRIVER };
                const [fetchSupport, supportListCount] = await Promise.all([  
                    this.supportModel.fetchSupportList(where, this.tableConstants.C2C_SUPPORTS, limit, offset),
                    this.supportModel.fetchSupportList(where, this.tableConstants.C2C_SUPPORTS, limit, offset, 1)
                ]);
            let tempStr = '', newArr = [];

            return await new Promise(async(res, rej) => {
                let query = {};
                for (let index = 0; index < fetchSupport.length; index++) {
                    let element = fetchSupport[index];
                    
                    query.id = element.support_category_id;
                    
                    const fetchCategory = await this.supportModel.fetchObjWithSelectedFields(query, ['name', 'parent_id'], this.tableConstants.C2C_SUPPORT_CATEGORIES);
                    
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
                            
                            if (parentid == 0) {
                                return false;
                            }else {
                              
                                const fetchCategoryAgain = await supportModal.fetchObjWithSelectedFields(query, ['name', 'parent_id'], tableConstants.C2C_SUPPORT_CATEGORIES);
                                console.log("fetchCategoryAgain",fetchCategoryAgain)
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

                        console.log("checkData", checkData)
                        // supportListCount = await
                        
                        if (!checkData && fetchSupport.length == newArr.length) {
                            break;
                        }
                    }

                    if (totalData < supportListCount) {
                        loadMore = true;
                    }
                    
                }
                setTimeout(() => {
                    res(true);
                },1000);
            }).then(async(values) => {
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { supportList: newArr, loadMore, supportListCount });
            }).catch((err) => {
                rej(true);
            });
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    // async getCatData(id){
    //     try {

    //     } catch (error) {
    //         this.logger.error(error);
    //         return error;
    //     }
    // }

    async getCatData(id) {

        try {
            // Function to fetch data recursively
            const fetchNameAndParent = async (id) => {
                const query = { 'id': id };
                const [rows] = await this.supportModel.fetchObjWithSelectedFields(query, ['id', 'name', 'parent_id'], this.tableConstants.C2C_SUPPORT_CATEGORIES);
                console.log("rows", rows);
    
                if (rows.length === 0) {
                    return { name: '', parent_id: 0 };
                }
                const { name, parent_id } = rows[0];
                if (parent_id === 0) {
                    return { name, parent_id };
                } else {
                    const parentData = await this.fetchNameAndParent(parent_id);
                    return { name: `${name} > ${parentData.name}`, parent_id: parentData.parent_id };
                }
            };
    
            // Fetch and print the concatenated names
            const result = await fetchNameAndParent(id);
            console.log('Concatenated Names:', result.name);
            return result.name;
        } catch (error) {
            console.error('Error fetching data:', error);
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