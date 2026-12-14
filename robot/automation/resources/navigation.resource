*** Settings ***
Library    SeleniumLibrary

*** Keywords ***

Open Home Screen

    Wait Until Element Is Visible
    ...    xpath=//span[normalize-space()='Home']
    ...    30s

    Click Element
    ...    xpath=//span[normalize-space()='Home']

    Sleep    2s


Open Holiday Screen

    Wait Until Element Is Visible
    ...    xpath=//span[normalize-space()='Holiday']
    ...    30s

    Click Element
    ...    xpath=//span[normalize-space()='Holiday']

    Sleep    2s


Open Projects Screen

    Wait Until Element Is Visible
    ...    xpath=//span[normalize-space()='Projects']
    ...    30s

    Click Element
    ...    xpath=//span[normalize-space()='Projects']

    Sleep    2s


Open Issue Center Screen

    Wait Until Element Is Visible
    ...    xpath=//span[contains(text(),'Issue')]
    ...    30s

    Click Element
    ...    xpath=//span[contains(text(),'Issue')]

    Sleep    2s


Open Timesheet Screen

    Wait Until Element Is Visible
    ...    xpath=//span[normalize-space()='Timesheet']
    ...    30s

    Click Element
    ...    xpath=//span[normalize-space()='Timesheet']

    Sleep    5s


Open Timesheet Tab

    [Arguments]    ${tab_name}

    Wait Until Element Is Visible
    ...    xpath=//button[contains(.,'${tab_name}')]
    ...    30s

    Scroll Element Into View
    ...    xpath=//button[contains(.,'${tab_name}')]

    Click Element
    ...    xpath=//button[contains(.,'${tab_name}')]

    Sleep    2s