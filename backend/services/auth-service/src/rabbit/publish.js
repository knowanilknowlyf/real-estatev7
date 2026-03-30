import amqp from "amqplib";

let channel;

export const connectRabbit = async () => {
  const connection = await amqp.connect(process.env.RABBIT_URL);
  channel = await connection.createChannel();
  await channel.assertExchange("auth.events", "topic", { durable: true });
  console.log("RabbitMQ connected → Auth Service");
};

export const publishEvent = (eventType, data) => {
  if (!channel) {
    console.error("RabbitMQ not connected");
    return;
  }
  channel.publish(
    "auth.events",
    eventType,
    Buffer.from(JSON.stringify(data))
  );
};