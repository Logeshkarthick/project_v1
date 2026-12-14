#*** Settings ***
#Resource    ../resources/resource.robot
#
#*** Test Cases ***
#Verify User Login
#    Open Application
#
#    Login To Application
#
#    Sleep    10s
#
#    ${current_url}=    Get Location
#    Log To Console    Current URL: ${current_url}
#
#    Should Contain
#    ...    ${current_url}
#    ...    /projects/my-projects
#
#    Capture Page Screenshot
#
#    Close Browser
#
#








*** Settings ***
Resource    ../resources/resource.robot

*** Variables ***
${USERNAME}    karpagam.b
${PASSWORD}    Relevantz@R2dc

*** Test Cases ***
Verify User Login
    Open Application

    Login To Application    ${USERNAME}    ${PASSWORD}

    Sleep    5s

    ${current_url}=    Get Location
    Log To Console    Current URL: ${current_url}

    Close Browser