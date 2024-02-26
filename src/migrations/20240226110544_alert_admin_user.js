/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable('c2c_admin', function (table) {
        table.string('device_id',100).nullable().after('is_active').comment('unique device id');
        table.text('device_token').nullable().after('device_id').comment('FCM token use from notification');
        table.enum('device_type', ['android', 'ios', 'web']).defaultTo('web').nullable().after('device_token').comment('web, android, ios');
        table.smallint('pass_code',4).nullable().after('device_type');
      });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable('c2c_admin', function (table) {
        // Rollback changes
        table.dropColumn("device_id");
        table.dropColumn("device_token");
        table.dropColumn("device_type");
        table.dropColumn("pass_code");
    });
};
