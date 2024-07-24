/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('c2c_notifications', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.integer('sender_id', 11).defaultTo(null).comment('FK-> c2c_users.id');
            table.foreign('sender_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('receiver_id', 11).defaultTo(null).comment('FK->c2c_users.id');
            table.foreign('receiver_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.tinyint('sender_type', 1).defaultTo(0).comment('0:admin,1:driver, 2:customer');
            table.tinyint('receiver_type', 1).defaultTo(0).comment('0:admin,1:driver, 2:customer,3:all');
            table.tinyint('type', 1).defaultTo(1).comment('1:job 2:user 3:broadcast 4:vehicle 5:payment,6:other');
            table.integer('type_id', 11).defaultTo(null);
            table.string('title', 100).notNullable();
            table.string('action', 50).notNullable();
            table.string('description', 255).notNullable();
            table.tinyint('is_read', 1).defaultTo(0).comment('0:unread, 1:read');
            table.datetime('read_at').defaultTo(null);
            table.dateTime('created_at').notNullable();
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_notifications');

};