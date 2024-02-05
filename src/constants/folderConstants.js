require('dotenv').config();
const folderConstants = {
    DEFAULT: {
        USERS_DEFAULT_IMAGE: process.env.ASSETS_URL_BASE ? `${process.env.ASSETS_URL_BASE}/image/default_user.png` : null,
        ADMIN_DEFAULT_IMAGE: process.env.ASSETS_URL_BASE ? `${process.env.ASSETS_URL_BASE}/image/admin.jpeg` : null,
        ADMIN_PROFILE_PATH: process.env.ASSETS_URL_BASE ? `${process.env.ASSETS_URL_BASE}/images/` : null,
    }

};
export default folderConstants;
