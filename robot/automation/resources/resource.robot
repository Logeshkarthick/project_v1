*** Settings ***
Library    SeleniumLibrary

*** Variables ***
${URL}         http://localhost:3000
${BROWSER}     chrome

${USERNAME}    karpagam.b
${PASSWORD}    Relevantz@R2dc

*** Keywords ***

Open Application
    Open Browser    ${URL}    ${BROWSER}
    Maximize Browser Window
    Set Selenium Timeout    30s

Login To Application
    [Arguments]    ${username}    ${password}

    Wait Until Element Is Visible
    ...    xpath=//input[@placeholder='User name']
    ...    30s

    Input Text
    ...    xpath=//input[@placeholder='User name']
    ...    ${username}

    Wait Until Element Is Visible
    ...    xpath=//input[@placeholder='Password']
    ...    20s

    Input Password
    ...    xpath=//input[@placeholder='Password']
    ...    ${password}

    Press Keys
    ...    xpath=//input[@placeholder='Password']
    ...    TAB

    Wait Until Element Is Visible
    ...    xpath=//button[@type='submit']
    ...    20s

    Click Button
    ...    xpath=//button[@type='submit']

    Wait Until Location Contains
    ...    /projects/my-projects
    ...    30s

    Sleep    3s

Close Application
    Capture Page Screenshot
    Close Browser