/* eslint-disable import/extensions, import/no-absolute-path */
import { DynamoDBStreamHandler } from "aws-lambda";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: DynamoDBStreamHandler = async (event: any) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    if (record.eventName == "INSERT") {
      const order = unmarshall(record.dynamodb.NewImage as any) as Order;
      await ddbDocClient.send(
        new UpdateCommand({
          TableName: process.env.TABLE_NAME,
          Key: {
            id: order.detail.eventId,
          },
          UpdateExpression: "SET ticketsSold = ticketsSold + :quantity",
          ExpressionAttributeValues: {
            ":quantity": order.detail.quantity,
          },
        })
      );
    }
  }
};
