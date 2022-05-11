export const getVideoToken = async (uid, channelName) => {
  var myHeaders = new Headers();

  var raw = JSON.stringify({
    uid: uid,
    channelName: channelName,
  });

  var requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: raw,
    redirect: "follow",
  };

  const result = await fetch(
    "https://52qu21f0xa.execute-api.ap-south-1.amazonaws.com/default/DEMO_AgoraRTCToken",
    requestOptions
  ).catch((error) => console.log("error", error));
  const jsonResult = await result.json();
  return jsonResult;
};
