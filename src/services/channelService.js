import { StatusCodes } from "http-status-codes";

import channelRepository from "../repositories/channelRepository.js";
import clientError from "../utils/errors/clientError.js";
import { isUserMemberOfWorkspace } from "./workspaceService.js";
import messageRepository from "../repositories/messageRepository.js";
import ClientError from "../utils/errors/clientError.js";

export const getChannelByIdService = async (channelId, userId) => {
  try {
    const channel =
      await channelRepository.getChannelWithWorkspaceDetails(channelId);
    if (!channel || !channel.workspaceId) {
      throw new clientError({
        explanation: "invalid data sent from the client",
        message: "Channel not found with provided ID",
        statusCode: StatusCodes.NOT_FOUND
      });
    }
    const isUserPartOfWorkspace = isUserMemberOfWorkspace(
      channel.workspaceId,
      userId
    );
    if (!isUserPartOfWorkspace) {
      throw new clientError({
        explanation:
          "user is not a member of the workspace and hence cannot access the channel",
        message: "user is not a member of the workspace",
        statusCode: StatusCodes.UNAUTHORIZED
      });
    }
    const messages = await messageRepository.getPaginatedMessages(
      { channelId },
      1,
      20
    );
    return {
      messages,
      _id: channel._id,
      name: channel.name,
      createdAt: channel.createdAt,
      updatedAt: channel.updatedAt,
      workspaceId: channel.workspaceId
    };
  } catch (error) {
    console.log("get Channel By Id error:", error);
    throw error;
  }
};
