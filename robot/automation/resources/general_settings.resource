*** Settings ***
Library    SeleniumLibrary

*** Variables ***
${SETTINGS_URL}          http://localhost:3000/settingsNavbar

${EDIT_BUTTON}           xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div/div/div/div[4]/button

${EXPORT_TEXTBOX}        xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div/div/div/div[2]/div[2]/div/input

${ATTACHMENT_TEXTBOX}    xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div/div/div/div[3]/div[2]/div/input

${SAVE_BUTTON}           xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div/div/div/div[4]/button[2]

*** Keywords ***

Open Settings Page
    Go To    ${SETTINGS_URL}

    Wait Until Page Contains Element
    ...    ${EDIT_BUTTON}
    ...    30s


Update General Settings

    Wait Until Element Is Visible
    ...    ${EDIT_BUTTON}
    ...    30s

    Click Element    ${EDIT_BUTTON}

    Sleep    3s

    Scroll Element Into View    ${EXPORT_TEXTBOX}

    Click Element    ${EXPORT_TEXTBOX}

    Press Keys    ${EXPORT_TEXTBOX}    CTRL+A

    Press Keys    ${EXPORT_TEXTBOX}    BACKSPACE

    Input Text    ${EXPORT_TEXTBOX}    55

    Scroll Element Into View    ${ATTACHMENT_TEXTBOX}

    Click Element    ${ATTACHMENT_TEXTBOX}

    Press Keys    ${ATTACHMENT_TEXTBOX}    CTRL+A

    Press Keys    ${ATTACHMENT_TEXTBOX}    BACKSPACE

    Input Text    ${ATTACHMENT_TEXTBOX}    4

    Click Element    ${SAVE_BUTTON}

    Wait Until Page Contains
    ...    Configuration updated successfully
    ...    30s

    Sleep    3s


Open Workday Tab

    Wait Until Page Contains Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[2]
    ...    30s

    Scroll Element Into View
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[2]

    Click Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[2]

    Sleep    2s


Open Time Entry Tab

    Wait Until Page Contains Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[3]
    ...    30s

    Click Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[3]

    Sleep    2s


Update Maximum Allowable Hours Per Day

    Wait Until Element Is Visible
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div/div[1]/input
    ...    30s

    Click Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div/div[1]/input

    Press Keys
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div/div[1]/input
    ...    CTRL+A

    Input Text
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div/div[1]/input
    ...    07:00

    Sleep    2s


Open User Specific Configuration Tab

    Wait Until Page Contains Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[4]
    ...    30s

    Click Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[4]

    Sleep    2s


Open SLA Management Tab

    Wait Until Page Contains Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[5]
    ...    30s

    Click Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[1]/div[2]/div/button[5]

    Sleep    2s


Select Approver Level Two

    Click Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div[2]/div/div[1]/div/div/button

    Sleep    2s

    Click Element
    ...    xpath=//*[normalize-space(text())='2']


Save SLA Management

    Click Element
    ...    xpath=/html/body/div[2]/div[2]/main/div/div/div[2]/div/div/div[3]/div/div[1]/div/button

    Sleep    3s