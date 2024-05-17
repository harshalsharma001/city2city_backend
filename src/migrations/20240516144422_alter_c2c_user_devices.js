/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_user_devices', function (table) {
        table.integer('admin_id', 11).comment("FK->C2C_admin.id").defaultTo(null).after('user_id');
        table.foreign('admin_id').references('id').inTable('c2c_admin').onDelete('CASCADE').onUpdate('NO ACTION');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_user_devices', function (table) {
    });
};