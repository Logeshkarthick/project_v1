*** Settings ***
Library    SeleniumLibrary

*** Variables ***
${URL}         http://localhost:3000
${USERNAME}    karpagam.b
${PASSWORD}    Relevantz@R2dc

*** Test Cases ***
Login To Application
    Open Browser    ${URL}    chrome
    Maximize Browser Window

    Wait Until Element Is Visible
    ...    xpath=//input[@placeholder='User name']
    ...    30s

    Input Text
    ...    xpath=//input[@placeholder='User name']
    ...    ${USERNAME}

    Input Password
    ...    xpath=//input[@placeholder='Password']
    ...    ${PASSWORD}

    Click Element
    ...    xpath=//button

    Sleep    10s

    ${current_url}=    Get Location
    Log To Console    Current URL: ${current_url}

    Capture Page Screenshot