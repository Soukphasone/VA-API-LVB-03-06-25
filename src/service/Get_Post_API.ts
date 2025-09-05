import { post_service } from "./service";
export async function checkUser(user: string, password: string) {
  const body = {
    Project_id: "PRJ100000000092",
    Request: {
      RequestID: "3",
      Username: user,
      Password: password,
    },
  };
  const { errorStatus, message, data } = await post_service("/login", body)
  if (errorStatus == '1') {
    console.error(message)
    console.error(data)
  } else {
    return data
  }
}
export async function menuList(role: string) {
  const body = {
    project_id: 'PRJ100000000092',
    menu_type: 'ALL',
    role: role,
    status: 'A',
    menu_action: 'Y'
  }
  const { errorStatus, message, data } = await post_service("/get/menu", body)
  if (errorStatus == '1') {
    console.error(message)
    console.error(data)
  } else {
    return data
  }
}
