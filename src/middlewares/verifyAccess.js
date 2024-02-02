import commonConstants from '~/constants/commonConstants';
import commonHelpers from '~/helpers/commonHelpers';
import tableConstants from '~/constants/tableConstants';
import BaseModel from '~/models/BaseModel';
const url = require('url');
const baseModelObj = new BaseModel();

/**
 * Verify user access.
 *
 * @param  {Object} req Request.
 * @param  {Object} res Response.
 * @param  {Object} next Next request.
 */
const verifyAccess = async (req, res, next) => {

    const notAllowedEndPoints = ['POST-staff', 'GET-staff', 'DELETE-staff'];
    const endPoint = req.url;
    const parsedUrl = url.parse(endPoint);
    const pathName = parsedUrl.pathname;

    const pathSegments = pathName.split('/'); // Split path into segments

    // Get the HTTP method
    const httpMethod = req.method;

    let apiEndPoint = pathSegments[pathSegments.length - 1].toLowerCase(); // Get the last segment


    if(httpMethod=='DELETE'){
        apiEndPoint = pathSegments[1].toLowerCase();
    }

    if(httpMethod=='POST' && pathSegments.length==4){
        apiEndPoint = pathSegments[1].toLowerCase();
    }

    // Concatenate the HTTP method with the endpoint
    const fullEndPoint = `${httpMethod}-${apiEndPoint}`;


    const userId = req.user.user_id;
    const type = await baseModelObj.fetchObjWithSingleRecord({ 'user_id': userId }, ['user_type'], tableConstants.CT_USERS);  

    if(notAllowedEndPoints.includes(fullEndPoint) && type.user_type==commonConstants.USER_TYPE.STAFF){
        const responseObj = {"code": commonHelpers.getResponseCode('ACCESS_DENIED_TO_STAFF')};
        return res.status(400).json(responseObj);
    }

    next();
};

module.exports = verifyAccess;