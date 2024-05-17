import BaseModel from '~/models/BaseModel';
import commonHelpers from '~/helpers/commonHelpers';
import tableConstants from '~/constants/tableConstants';
import commonConstants from '~/constants/commonConstants';



const baseModelObj = new BaseModel();

export class commonServices {

    /*
     *check valid user login after jwt token validate then check user with divice id 
     */
    async checkValidUserLogin(req) {
        try {
            let userId, deviceId, isExist, userType;

            userId = await commonHelpers.decrypt(req.user.user_id);
            req.user.user_id = userId;
            deviceId = req.user.device_id;
            userType = req.user.user_role;

            // set condition for valid login.

            if (userType == commonConstants.USER_TYPE.ADMIN) {
                let query = {
                    'admin_id': userId,
                    'device_id': deviceId
                }
                let isExistInDevice = await baseModelObj.fetchObjWithSingleRecord(query, 'id', tableConstants.C2C_USER_DEVICES);
                
                if (isExistInDevice) {
                    isExist = await baseModelObj.fetchObjWithSingleRecord({ 'id': userId }, 'id', tableConstants.C2C_ADMIN);
                }

            } else {
                let query = {
                    'user_id': userId,
                    'device_id': deviceId
                }
                isExist = await baseModelObj.fetchJoinObj(query, 'user_id', tableConstants.C2C_USER_DEVICES, 'id', tableConstants.C2C_USERS);
            }

            // check if user not found with current divice set response for false
            if (isExist === undefined) {
                return false;
            }
            // return true if user found
            return true;

        } catch (error) {
            return false;
        }
    }

}