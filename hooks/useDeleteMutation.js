import { showToast } from "@/app/commponet/Application/tostify";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

const useDeleteMutation = (queryKey, deleteEndPoint) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ids, deleteType }) => {
      const { data: response } = await axios({
        url: deleteEndPoint,
        method: deleteType === "PD" ? "DELETE" : "PUT",
        data: { ids, deleteType },
      });

      if (!response.success) {
        throw new Error(response.message || "Request failed");
      }
      return response;
    },
    onSuccess: (data) => {
      showToast("success", data.message);
      queryClient.invalidateQueries([queryKey]);
    },
    onError: (error) => {
      console.log("ERROR:", error);
      const errorMsg =
        error.response?.data?.message || error.message || "Unexpected error";
      showToast("error", errorMsg);
    },
  });
};

export default useDeleteMutation;
