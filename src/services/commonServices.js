import BaseModel from '~/models/BaseModel';
import commonHelpers from '~/helpers/commonHelpers';
import tableConstants from '~/constants/tableConstants';


const baseModelObj = new BaseModel();

export class commonServices {

    /*
     *check valid user login after jwt token validate then check user with divice id 
     */
    async checkValidUserLogin(req) {
        try {
            let userId, deviceId, isExist;
            
            userId = await commonHelpers.decrypt(req.user.user_id);
            req.user.user_id = userId;
            deviceId = req.user.device_id;
            
            // set condition for valid login.
            let query = {
                'user_id': userId,
                'device_id': deviceId
            }
           
            isExist = await baseModelObj.fetchJoinObj(query, 'user_id', tableConstants.C2C_USER_DEVICES, 'id', tableConstants.C2C_USERS);
            req.user.user_role= isExist.user_role;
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