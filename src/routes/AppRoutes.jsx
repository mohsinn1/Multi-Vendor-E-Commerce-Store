import {Routes, Route, Navigate} from 'react-router-dom'
import RoleGuard from './RoleGuard'
import StorefrontLayout from '../components/layouts/StorefrontLayout';

function Home(){
    return <div>Home Page</div>;
}


function Login(){
    return <div>Login Page</div>;
}

function SellerHome(){
    return <div>Seller Dashboard</div>;
}

function AdminHome(){
    return <div>Admin Dashboard</div>;
}


function AppRoutes(){
    return(
        <Routes>

            <Route element={<StorefrontLayout/>}>
                <Route path='/' element = {<Home/>}/>

            </Route>

            <Route path='/login' element = {<Login/>}/>

        
            <Route 
            
            element={<RoleGuard allowedRoles={['vendor']} />}>
            <Route path="/seller" element={<SellerHome/>} />

            </Route>


            <Route 
            
            element={<RoleGuard allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminHome/>} />

            </Route>


            <Route path = '*' element ={<Navigate to ='/' replace/>} />


        </Routes>

    )
}

export default AppRoutes