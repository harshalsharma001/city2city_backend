/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable('c2c_discount_coupons', function (table) {
        table.tinyint('is_visible', 4).defaultTo(1).comment('0:invisible, 1:visible').after('is_active');
        table.enum('coupon_category', ['welcome']).defaultTo(null).comment('welcome').after('is_visible'); 
    });  
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable('c2c_discount_coupons', function (table) {
    });
};
