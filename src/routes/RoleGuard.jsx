import {Navigate,Outlet} from 'react-router-dom'

function RoleGuard({allowedRoles}){

    const mockUser = {
        'role':'customer'
    };

    if (allowedRoles.includes(mockUser.role)){
        return(<Outlet/>)
    }

    else{
        return(<Navigate to='/login' replace/>)
    }

}


export default RoleGuard