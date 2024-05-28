exports.up = function (knex) {
    return knex.raw(`
        CREATE DEFINER=root@localhost FUNCTION CalculateUserRating(user_id INT)
        RETURNS JSON
        NO SQL
        BEGIN
            DECLARE avg_rating FLOAT;
            DECLARE rating_count INT;
            
            SELECT ROUND(AVG(rating), 2), COUNT(*) INTO avg_rating, rating_count
            FROM c2c_reviews_ratings
            WHERE driver_id = user_id;

            IF avg_rating IS NULL THEN
                SET avg_rating = 0;
            END IF;
        
            RETURN JSON_OBJECT('average_rating', avg_rating, 'rating_count', rating_count);
        END;
    `);
};

exports.down = function (knex) {
    return knex.raw(`
        DROP FUNCTION IF EXISTS CalculateUserRating;
    `);
};
