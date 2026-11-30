import { Link } from "react-router-dom";

function NotFound(){

    return(

        <div 
            className="
                h-dvh
                flex justify-center items-center
                before:content-['']
                before:absolute before:inset-0 before:-z-10
                before:bg-login-main
                before:bg-cover before:bg-center before:bg-no-repeat
                before:brightness-40
            "
        >

            <main className="
                w-[30%]
                bg-support rounded-md p-2 
                flex flex-col gap-5
                justify-center items-center
                "
            >

                <h2 className="text-2xl">404 Page Not Found</h2>
                <Link 
                    to="/" 
                    className="
                        bg-black-green text-white 
                        rounded-2xl p-2
                        hover:bg-black-green-hover active:bg-black-green-active
                    "
                >
                    Return Home
                </Link>
                
                <hr />

                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQErdMeBevKRfZRo3d_pw-ztea_ja9OZFWQyxKuQCTcj88erndnRHnJ6U0&s=10" alt="cat_Photo" className="w-[20dvw] h-[20dvw] bg-center bg-cover"/>

            </main>

        </div>

    );

}

export default NotFound;