/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .createTable('swiftvan_user_devices', function (table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('user_id', 11).comment("FK->swiftvan_users.id").defaultTo(null);
        table.foreign('user_id').references('id').inTable('swiftvan_users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string('device_id', 100).comment("unique device id").defaultTo(null);
        table.text('device_token').comment("its comes from firbase token for notification").defaultTo(null);
        table.enum('device_type', ['android', 'ios', 'web']).defaultTo('web').notNullable().comment('web, android, ios');
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        table.datetime('updated_at').defaultTo(null);
    })
};

/**
* @param { import("knex").Knex } knex
* @returns { Promise<void> }
*/
exports.down = function (knex) {
return knex.schema.dropSchema('swiftvan_user_devices');
};

